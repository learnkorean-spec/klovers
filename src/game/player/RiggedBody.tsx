import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { AdditiveBlending, AnimationMixer, BufferAttribute, CircleGeometry, Color, DoubleSide, Frustum, LoopOnce, LoopRepeat, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Quaternion, Sphere, SphereGeometry, Vector3, type Camera, type AnimationAction, type AnimationClip, type Bone, type BufferGeometry, type Group, type Material, type SkinnedMesh, type Texture } from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { isTouchFirst } from "../systems/webgl";
import { pickQuality } from "../systems/quality";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { growHair, LINA_HAIR, type HairStyle } from "./hairEngine";

/**
 * A real, rigged person (a Mixamo character) driven by a small set of
 * shared motions. The owner says which looping motion to play (`clip`) and
 * may ask for a one-off (`once`: a wave, a hop); the body cross-fades.
 *
 * Assets: public/assets/world/people — people ≈0.8–1.7 MB each (meshopt
 * geometry, WebP textures; skin and faces 2K, upscaled 23 Oct 2026), motions 25–250 KB, shared by everyone.
 */
const BASE = "/assets/world/people/";

const extend = (loader: GLTFLoader) => {
  loader.setMeshoptDecoder(MeshoptDecoder);
};

export type Clip = "idle" | "walk" | "run" | "talk" | "wave" | "jump" | "sit" | "look";
const CLIPS: Clip[] = ["idle", "walk", "run", "talk", "wave", "jump", "sit", "look"];
const ONCE = new Set<Clip>(["wave", "jump"]);

/** Recolour clothes by mesh name. The fabric stays: see `dye`. `keepMap` tints the texture as it is (hair). */
export type DressRule = {
  match: RegExp;
  color: string;
  keepMap?: boolean;
  /** How much of the texture's light and dark shows (default 0.6). */
  contrast?: number;
  /**
   * Tint instead of dye: shift the texture's own average colour to `color`,
   * keeping every other colour in it (skin: lips stay rosier, brows darker,
   * the whites of the eyes white).
   */
  tint?: boolean;
};

const LIMITS = typeof window !== "undefined" ? pickQuality() : { maxTexture: 4096, maxDetail: 4096 };
const fitted = new WeakSet<Texture>();
/** Android phones that report 6 GB or more: the person you play keeps full 2048² colour maps. */
const strongPhone = typeof navigator !== "undefined" && ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 0) >= 6;

/**
 * Shrinks a texture whose side is over the tier's limit (systems/quality),
 * once, before it is first drawn: on phones the people's 2048² colour maps
 * go to the graphics card at 1024² and their 1024² relief and shine maps
 * at 512², a quarter of the memory each. Only images without see-through
 * parts are ever over the limit (the hair's colour map is 1024²), so
 * drawing through a 2D canvas loses nothing.
 */
function fitTexture(t: Texture, max: number) {
  if (fitted.has(t)) return;
  fitted.add(t);
  const img = t.image as (CanvasImageSource & { width: number; height: number; close?: () => void }) | undefined;
  if (!img || typeof document === "undefined") return;
  const side = Math.max(img.width, img.height);
  if (!side || side <= max) return;
  const k = max / side;
  const cv = document.createElement("canvas");
  cv.width = Math.round(img.width * k);
  cv.height = Math.round(img.height * k);
  const ctx = cv.getContext("2d");
  if (!ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  try {
    ctx.drawImage(img, 0, 0, cv.width, cv.height);
  } catch {
    return;
  }
  // Each picture belongs to this one texture (the glTF loader makes one per
  // image), and an ImageBitmap holds its memory until it is closed.
  img.close?.();
  t.image = cv;
  t.needsUpdate = true;
}

/** Small greyscale copies of textures, read once, for measuring brightness. */
const pixels = new WeakMap<Texture, { w: number; h: number; lum: Float32Array; alpha: Uint8Array; rgb: Float32Array } | null>();

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

function readLuminance(tex: Texture) {
  if (pixels.has(tex)) return pixels.get(tex) ?? null;
  let out: { w: number; h: number; lum: Float32Array; alpha: Uint8Array; rgb: Float32Array } | null = null;
  try {
    const img = tex.image as CanvasImageSource | undefined;
    if (img && typeof document !== "undefined") {
      const w = 128;
      const h = 128;
      const cv = document.createElement("canvas");
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        const lum = new Float32Array(w * h);
        const alpha = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) alpha[i] = d[i * 4 + 3];
        const rgb = new Float32Array(w * h * 3);
        for (let i = 0; i < w * h; i++) {
          rgb[i * 3] = toLinear(d[i * 4] / 255);
          rgb[i * 3 + 1] = toLinear(d[i * 4 + 1] / 255);
          rgb[i * 3 + 2] = toLinear(d[i * 4 + 2] / 255);
          lum[i] = 0.2126 * rgb[i * 3] + 0.7152 * rgb[i * 3 + 1] + 0.0722 * rgb[i * 3 + 2];
        }
        out = { w, h, lum, alpha, rgb };
      }
    }
  } catch {
    out = null;
  }
  pixels.set(tex, out);
  return out;
}

/**
 * Mean (linear) brightness of the texture where this mesh is drawn: sampled
 * at triangle centres (corners of hair cards sit on their see-through
 * edges), each sample weighted by how opaque the texture is there.
 */
function meanUnder(geometry: BufferGeometry, tex: Texture): number | null {
  const px = readLuminance(tex);
  const uv = geometry.getAttribute("uv");
  if (!px || !uv) return null;
  const index = geometry.getIndex();
  const tris = index ? index.count / 3 : uv.count / 3;
  const step = Math.max(1, Math.floor(tris / 1500));
  let sum = 0;
  let weight = 0;
  for (let t = 0; t < tris; t += step) {
    let u = 0;
    let v = 0;
    for (let k = 0; k < 3; k++) {
      const i = index ? index.getX(t * 3 + k) : t * 3 + k;
      u += uv.getX(i) / 3;
      v += uv.getY(i) / 3;
    }
    const x = Math.min(px.w - 1, Math.max(0, Math.floor((((u % 1) + 1) % 1) * px.w)));
    const y = Math.min(px.h - 1, Math.max(0, Math.floor((((v % 1) + 1) % 1) * px.h)));
    const a = px.alpha[y * px.w + x] / 255;
    sum += px.lum[y * px.w + x] * a;
    weight += a;
  }
  return weight > 0.5 ? sum / weight : null;
}

/** The most a skin tone may brighten the texture, per channel. */
const SKIN_LIMIT = 2.6;
/** How much of its charted colour skin gives back, per channel. */
const SKIN_LIGHT = [0.72, 0.64, 0.58];

/** The texture's average colour (linear RGB) over the faces of this mesh, or null. */
function meanColorUnder(geometry: BufferGeometry, tex: Texture): [number, number, number] | null {
  const px = readLuminance(tex);
  const uv = geometry.getAttribute("uv");
  if (!px || !uv) return null;
  const index = geometry.getIndex();
  const tris = index ? index.count / 3 : uv.count / 3;
  const step = Math.max(1, Math.floor(tris / 1500));
  const sum = [0, 0, 0];
  let weight = 0;
  for (let t = 0; t < tris; t += step) {
    let u = 0;
    let v = 0;
    for (let k = 0; k < 3; k++) {
      const i = index ? index.getX(t * 3 + k) : t * 3 + k;
      u += uv.getX(i) / 3;
      v += uv.getY(i) / 3;
    }
    const x = Math.min(px.w - 1, Math.max(0, Math.floor((((u % 1) + 1) % 1) * px.w)));
    const y = Math.min(px.h - 1, Math.max(0, Math.floor((((v % 1) + 1) % 1) * px.h)));
    const j = y * px.w + x;
    const [r, g, b] = [px.rgb[j * 3], px.rgb[j * 3 + 1], px.rgb[j * 3 + 2]];
    // Skin only: the body's texture also holds the scalp under the hair,
    // brows, lashes and the dark of the eyes. Counted in, they pulled the
    // average so low that every tone hit the brightening limit and the
    // texture's own hue (tan on some bodies) stayed as it was.
    if (r < 0.1 || r < g || g < b * 0.8) continue;
    const a = px.alpha[j] / 255;
    sum[0] += r * a;
    sum[1] += g * a;
    sum[2] += b * a;
    weight += a;
  }
  return weight > 0.5 ? [sum[0] / weight, sum[1] / weight, sum[2] / weight] : null;
}

/**
 * Dye a garment: its colour becomes `color`, but the texture's light and
 * dark (folds, seams, weave, stitching) stay, measured against the garment's
 * own average so the result averages to the colour asked for. A flat colour
 * with only the normal map left read as plastic.
 */
function dye(mat: MeshStandardMaterial, color: string, ref: number, contrast = 0.6) {
  mat.color = new Color(color);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.dyeRef = { value: Math.max(ref, 0.002) };
    shader.uniforms.dyeContrast = { value: contrast };
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "uniform float dyeRef;\nuniform float dyeContrast;\nvoid main() {")
      .replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
  vec4 dyeTex = texture2D( map, vMapUv );
  float dyeLum = dot( dyeTex.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );
  diffuseColor.rgb *= clamp( pow( dyeLum / dyeRef, dyeContrast ), 0.45, 1.3 );
#endif`,
      );
  };
  mat.customProgramCacheKey = () => "klovers-dye";
}

type Shader = Parameters<NonNullable<Material["onBeforeCompile"]>>[0];

/** Add a shader change to a material, keeping any it already has (dye, skin, rim). */
function tweak(mat: MeshStandardMaterial, key: string, fn: (shader: Shader) => void) {
  const prev = mat.onBeforeCompile;
  const prevKey = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    prev.call(mat, shader, renderer);
    fn(shader);
  };
  mat.customProgramCacheKey = () => `${prevKey}|${key}`;
}

/**
 * A soft rim of warm light at the edges of people (where the surface turns
 * away from the camera): they separate from walls and crowds the way a lit
 * figure does in a photograph, without any extra light in the scene.
 */
function rim(mat: MeshStandardMaterial, strength = 0.2) {
  tweak(mat, `rim${strength}`, (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `{
  float rimF = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
  outgoingLight += vec3(1.0, 0.89, 0.72) * pow(rimF, 3.0) * ${strength.toFixed(2)};
}
#include <opaque_fragment>`,
    );
  });
}

/**
 * Skin: Mixamo's gloss maps read as wet, oily skin under the sky light
 * (bright patches on foreheads and noses). A floor on roughness keeps a soft
 * sheen without the shine.
 *
 * And skin is not a painted shell: light sinks in and comes out a little
 * further on, reddened by what it passed through. So each light wraps round
 * the turn of a cheek or a nose — red furthest, blue hardly at all — and the
 * edge of the shade on a face is warm, not grey. Fine pores break the sheen
 * up close and fade out before they could shimmer.
 */
function skin(mat: MeshStandardMaterial) {
  tweak(mat, "skin2", (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = max( roughnessFactor, 0.46 );")
      .replace(
        "#include <lights_physical_pars_fragment>",
        `#include <lights_physical_pars_fragment>
void RE_Direct_Skin( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  float ndl = dot( geometryNormal, directLight.direction );
  vec3 wrap = vec3( 0.40, 0.15, 0.07 );
  vec3 soft = clamp( ( vec3( ndl ) + wrap ) / ( ( 1.0 + wrap ) * ( 1.0 + wrap ) ), 0.0, 1.0 );
  reflectedLight.directDiffuse += max( soft - clamp( ndl, 0.0, 1.0 ), vec3( 0.0 ) ) * directLight.color * BRDF_Lambert( material.diffuseColor );
}
#undef RE_Direct
#define RE_Direct RE_Direct_Skin`,
      )
      .replace(
        "#include <opaque_fragment>",
        `{
  // Blood under the skin: thin edges against the light glow faintly red.
  float skinF = 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 );
  outgoingLight += diffuseColor.rgb * vec3( 0.30, 0.07, 0.03 ) * skinF * skinF;
}
#include <opaque_fragment>`,
      );
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
#ifdef USE_MAP
{
  vec2 po = vMapUv * 900.0;
  float poFade = 1.0 - smoothstep( 0.25, 0.8, max( length( dFdx( po ) ), length( dFdy( po ) ) ) );
  if ( poFade > 0.0 ) {
    vec2 pi = floor( po ); vec2 pf = fract( po ) - 0.5;
    vec2 ph = fract( sin( vec2( dot( pi, vec2( 127.1, 311.7 ) ), dot( pi, vec2( 269.5, 183.3 ) ) ) ) * 43758.5453 ) - 0.5;
    vec2 pd = pf - ph * 0.5;
    float pit = smoothstep( 0.45, 0.05, length( pd ) );
    normal = normalize( normal + vec3( pd * pit * 0.35 * poFade, 0.0 ) );
  }
}
#endif`,
    );
  });
}

/** One unit sphere shared by every cornea (scaled per eye): a new one per person was never freed. */
const CORNEA_SPHERE = new SphereGeometry(1, 24, 16);

/** One glossy, see-through cornea for every eye: catches the sky as a small bright highlight. */
const CORNEA = new MeshStandardMaterial({ color: 0x000000, roughness: 0.06, metalness: 0, transparent: true, blending: AdditiveBlending, depthWrite: false, envMapIntensity: 2.2 });

/**
 * Eyes that look alive: the models' eyes are painted, so they never catch
 * the light. A small glossy cornea over each eye adds the highlight a real
 * eye has. Mixamo rigs have no eye bones, so the eyes are found from the
 * eyelashes (one cluster each side) and the corneas ride on the head bone.
 */
function addCorneas(root: Group) {
  let lashes: SkinnedMesh | null = null;
  let head: Bone | null = null;
  root.traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh && /eyela/i.test(o.name)) lashes = o as SkinnedMesh;
    // GLTFLoader drops the ":" from "mixamorig:Head".
    if ((o as Bone).isBone && /Head$/.test(o.name)) head = o as Bone;
  });
  const l = lashes as SkinnedMesh | null;
  const h = head as Bone | null;
  if (!l || !h) return;
  root.updateMatrixWorld(true);
  l.skeleton.update();
  const pos = l.geometry.getAttribute("position");
  const v = new Vector3();
  const headX = new Vector3().setFromMatrixPosition(h.matrixWorld).x;
  const sides = [
    { sum: new Vector3(), n: 0, minX: Infinity, maxX: -Infinity },
    { sum: new Vector3(), n: 0, minX: Infinity, maxX: -Infinity },
  ];
  for (let i = 0; i < pos.count; i++) {
    l.getVertexPosition(i, v);
    v.applyMatrix4(l.matrixWorld);
    const s = sides[v.x < headX ? 0 : 1];
    s.sum.add(v);
    s.n++;
    s.minX = Math.min(s.minX, v.x);
    s.maxX = Math.max(s.maxX, v.x);
  }
  for (const s of sides) {
    if (s.n < 4) continue;
    const c = s.sum.divideScalar(s.n);
    const r = (s.maxX - s.minX) * 0.42;
    if (!(r > 0) || r > 0.05) continue;
    const eye = new Mesh(CORNEA_SPHERE, CORNEA);
    eye.scale.setScalar(r);
    eye.name = "cornea";
    eye.renderOrder = 2;
    // The lashes sit on the lid edge, at the front of the eye: the cornea's
    // front just there, its centre one radius behind.
    eye.position.set(c.x, c.y, c.z + 0.0015 - r);
    root.add(eye);
    eye.updateMatrixWorld(true);
    h.attach(eye);
  }
}

/**
 * Cloth: the converter's gloss maps left sweaters and trousers shining like
 * wet rubber under the sky light. Real cloth is matte; a floor on roughness.
 * Its threads are drawn in too (over and under, from the garment's own
 * layout), so a shirt still reads as cloth when someone stands right by the
 * camera, and its fuzz catches light at the edge. The weave fades out before
 * a thread gets finer than a pixel.
 */
function cloth(mat: MeshStandardMaterial) {
  tweak(mat, "cloth2", (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = max( roughnessFactor, 0.68 );")
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
#ifdef USE_MAP
{
  vec2 th = vMapUv * 860.0;
  float thFade = 1.0 - smoothstep( 0.3, 0.9, max( length( dFdx( th ) ), length( dFdy( th ) ) ) );
  if ( thFade > 0.0 ) {
    float over = mod( floor( th.x ) + floor( th.y ), 2.0 );
    vec2 tf = fract( th ) - 0.5;
    vec2 lean = over > 0.5 ? vec2( 0.0, tf.y ) : vec2( tf.x, 0.0 );
    normal = normalize( normal + vec3( lean * 0.5 * thFade, 0.0 ) );
    diffuseColor.rgb *= 1.0 - 0.16 * thFade * dot( lean, lean ) * 4.0;
  }
}
#endif`,
      )
      .replace(
        "#include <opaque_fragment>",
        `{
  float fuzz = 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 );
  outgoingLight += diffuseColor.rgb * reflectedLight.indirectDiffuse * fuzz * fuzz * fuzz * 1.4;
}
#include <opaque_fragment>`,
      );
  });
}

/**
 * Hair is a stack of cut-out cards, each lit by its own flat normal, so up
 * close it read as shredded paper: every card a different brightness, and
 * the back of a card (double-sided) turned dark. Hair normals are bent most
 * of the way toward "out from the head" (from a vertical capsule through the
 * hair's middle, so long hair hanging below the ears points outward too),
 * which lights the hair as one soft mass the way it reads in a photograph,
 * and `hairShade` stops the back faces from flipping them. Once per geometry
 * (clones share it; the light copies get the same change).
 */
const HAIR_MESH = /hair/i;

/**
 * One corner of one lock on a woman's body was tied to her upper arm instead
 * of her head (a slip in the original model), so a black spike shot out past
 * her ear whenever the arm moved. Any corner that follows a different bone
 * from both its neighbours in every triangle it belongs to follows them.
 */
function mendHair(geo: BufferGeometry) {
  const joint = geo.getAttribute("skinIndex");
  const weight = geo.getAttribute("skinWeight");
  const ix = geo.index;
  if (!joint || !weight || !ix) return;
  const lead = new Int16Array(joint.count);
  for (let i = 0; i < joint.count; i++) {
    let best = 0;
    for (let k = 1; k < 4; k++) if (weight.getComponent(i, k) > weight.getComponent(i, best)) best = k;
    lead[i] = joint.getComponent(i, best);
  }
  // A neighbour to copy from; -1 once any triangle agrees with the corner.
  const from = new Int32Array(joint.count).fill(-2);
  for (let t = 0; t < ix.count; t += 3) {
    const v = [ix.getX(t), ix.getX(t + 1), ix.getX(t + 2)];
    for (let k = 0; k < 3; k++) {
      const [a, b, c] = [v[k], v[(k + 1) % 3], v[(k + 2) % 3]];
      if (lead[a] !== lead[b] && lead[b] === lead[c]) {
        if (from[a] === -2) from[a] = b;
      } else from[a] = -1;
    }
  }
  for (let i = 0; i < from.length; i++) {
    if (from[i] < 0) continue;
    for (let k = 0; k < 4; k++) {
      joint.setComponent(i, k, joint.getComponent(from[i], k));
      weight.setComponent(i, k, weight.getComponent(from[i], k));
    }
    joint.needsUpdate = true;
    weight.needsUpdate = true;
  }
}

const softened = new WeakSet<BufferGeometry>();
function softHair(name: string, geo: BufferGeometry) {
  if (!HAIR_MESH.test(name) || softened.has(geo)) return;
  const pos = geo.getAttribute("position");
  const nor = geo.getAttribute("normal");
  if (!pos || !nor || !pos.count) return;
  softened.add(geo);
  mendHair(geo);
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return;
  const cx = (box.min.x + box.max.x) / 2;
  const cz = (box.min.z + box.max.z) / 2;
  // The skull's middle sits about one head-radius below the top of the hair.
  const r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
  const cy = box.max.y - r;
  const v = new Vector3();
  const n = new Vector3();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    v.set(pos.getX(i) - cx, y > cy ? y - cy : 0, pos.getZ(i) - cz);
    if (v.lengthSq() < 1e-10) continue;
    v.normalize();
    n.set(nor.getX(i), nor.getY(i), nor.getZ(i));
    if (n.dot(v) < 0) n.negate();
    n.multiplyScalar(0.3).addScaledVector(v, 0.7).normalize();
    nor.setXYZ(i, n.x, n.y, n.z);
  }
  nor.needsUpdate = true;
}

/** Double-sided hair keeps its (outward) normal on both faces of a card. */
function hairShade(mat: MeshStandardMaterial) {
  tweak(mat, "hairShade", (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "#undef DOUBLE_SIDED\n#include <normal_fragment_begin>\n#define DOUBLE_SIDED");
  });
}

/**
 * People are drawn only when on screen: their skinned bounds used to follow
 * the bind pose, so they were never culled — everyone behind the camera
 * still cost their full triangles. A sphere round the rest pose, generously
 * enlarged for sitting, reaching and walking, is safe to cull by.
 */
function cullable(root: Group) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const m = o as SkinnedMesh;
    if (!m.isSkinnedMesh) return;
    m.computeBoundingSphere();
    if (m.boundingSphere) m.boundingSphere.radius = m.boundingSphere.radius * 1.5 + 0.3;
    m.frustumCulled = true;
  });
}

/** A face's own proportions: the head bone scaled a little (width, height, depth). */
export type HeadShape = [number, number, number];

function prepare(root: Group, rules: DressRule[], hi = false) {
  root.traverse((o) => {
    // Mixamo numbers the rig per character ("mixamorig9:Hips"); the shared
    // motions use the plain name, so every rig is renamed to match.
    o.name = o.name.replace(/^mixamorig\d+/, "mixamorig");
    const m = o as Mesh;
    if (!m.isMesh) return;
    m.castShadow = true;
    m.receiveShadow = true;
    // Culled by a padded rest-pose sphere (cullable, below), not the bind-pose bounds.
    m.frustumCulled = false;
    softHair(m.name, m.geometry);
    if (!(m.material instanceof MeshStandardMaterial)) return;
    // The converter reads Mixamo's gloss map as metal (dark, mirror-like
    // skin) and leaves hair at zero opacity: skin and cloth are not metal,
    // and hair is cut-out cards.
    const mat = (m.material as MeshStandardMaterial).clone();
    mat.metalness = 0;
    mat.metalnessMap = null;
    mat.color = new Color(1, 1, 1);
    if (/hair|eyelash/i.test(m.name) || mat.transparent || mat.opacity < 1) {
      mat.transparent = false;
      mat.opacity = 1;
      mat.alphaTest = 0.45;
      // Soft strand edges where the canvas is multisampled (it is).
      mat.alphaToCoverage = true;
      mat.side = DoubleSide;
      mat.depthWrite = true;
      // Hair came in at roughness ≈0.16 once its fake metal was gone: a
      // wet, plastic shine; at 0.62 each card still glinted on its own.
      // Real hair has a soft, low sheen.
      mat.roughness = 0.8;
      // Layered cards shadow each other into dark patches: hair still casts
      // on the body and the ground, but does not take shadows itself.
      m.receiveShadow = false;
    }
    // Sharp at a slant and at a distance: glTF textures arrive unfiltered
    // (1×), so skin, cloth and hair went soft the moment a person turned or
    // stood a few metres off — whatever resolution they were made at. The
    // renderer clamps this to what the graphics card allows.
    const aniso = isTouchFirst() ? 4 : 16;
    for (const t of [mat.map, mat.normalMap, mat.roughnessMap, mat.aoMap]) {
      if (t) fitTexture(t, t === mat.map ? (hi ? Math.max(LIMITS.maxTexture, 2048) : LIMITS.maxTexture) : LIMITS.maxDetail);
      if (t && t.anisotropy < aniso) {
        t.anisotropy = aniso;
        t.needsUpdate = true;
      }
    }
    if (/_Body$/.test(m.name)) skin(mat);
    const isHair = /hair|eyelash/i.test(m.name);
    const rule = rules.find((r) => r.match.test(m.name));
    if (rule?.tint) {
      // Skin: shift the texture's average to the person's tone, keep the rest.
      const mean = mat.map ? meanColorUnder(m.geometry, mat.map) : null;
      if (mean) {
        const target = new Color(rule.color);
        const f = [target.r / Math.max(mean[0], 0.004), target.g / Math.max(mean[1], 0.004), target.b / Math.max(mean[2], 0.004)];
        // Never brighten past the limit, but scale all three together when
        // it is reached, so the shift in hue (toward the tone) survives.
        const k = Math.min(1, SKIN_LIMIT / Math.max(...f));
        // Real skin gives back less light than its colour on a chart suggests
        // (blue least): at full strength faces burnt out white in the sun.
        mat.color = new Color(...(f.map((x, i) => Math.max(0.35, x * k * SKIN_LIGHT[i])) as [number, number, number]));
      }
    } else if (rule) {
      const ref = !rule.keepMap && mat.map ? meanUnder(m.geometry, mat.map) : null;
      if (rule.keepMap) mat.color = new Color(rule.color);
      else if (ref !== null) dye(mat, rule.color, ref, rule.contrast);
      else {
        // Could not read the texture: the old flat colour.
        mat.map = null;
        mat.color = new Color(rule.color);
      }
    }
    // After the dye (which sets its own shader change): matte cloth and the rim on top.
    if (/Shirt|Sweater|Suit|Pants|Collar|Tie/.test(m.name)) cloth(mat);
    if (!isHair) rim(mat, /_Body$/.test(m.name) ? 0.16 : 0.22);
    else if (HAIR_MESH.test(m.name)) hairShade(mat);
    mat.needsUpdate = true;
    m.material = mat as Material;
  });
}

/** Hips travel is the world's job: keep only the up-and-down (or nothing). */
function inPlace(clip: AnimationClip, keepHeight: boolean): AnimationClip {
  const c = clip.clone();
  c.tracks = c.tracks.filter((t) => keepHeight || !/Hips\.position$/.test(t.name));
  for (const t of c.tracks) {
    if (!/Hips\.position$/.test(t.name)) continue;
    const v = t.values;
    for (let i = 0; i < v.length; i += 3) {
      v[i] = v[0];
      v[i + 2] = v[2];
    }
  }
  return c;
}

export interface BodyControl {
  /** The looping motion to show now. */
  clip: Clip;
  /** A one-off to play once (cleared by the body when it starts). */
  once: Clip | null;
  /** Playback speed for walk / run (feet keep pace with the ground). */
  rate: number;
  /** Saying a line now: the lips move (people in a conversation set this). */
  speaking?: boolean;
}

/** Where a person may look: someone's position (the learner), or nobody. */
export type LookTarget = MutableRefObject<{ position: { x: number; y: number; z: number } }> | undefined;

const UP = new Vector3(0, 1, 0);
const _fwd = new Vector3();
const _pos = new Vector3();
const _q = new Quaternion();
const _qw = new Quaternion();
const _qp = new Quaternion();

/**
 * Turn the head (and a little of the neck) toward `target` after the
 * motion has posed the body: people notice the learner walking past, follow
 * them with their eyes while near, then look back to what they were doing.
 */
function lookToward(bone: Bone, yaw: number, pitch: number) {
  if (!bone.parent) return;
  bone.getWorldQuaternion(_qw);
  _q.setFromAxisAngle(UP, yaw);
  _qw.premultiply(_q);
  if (pitch) {
    // Nod about the bone's own sideways axis (its local x).
    _q.setFromAxisAngle(new Vector3(1, 0, 0), pitch);
    _qw.multiply(_q);
  }
  bone.parent.getWorldQuaternion(_qp).invert();
  bone.quaternion.copy(_qp.multiply(_qw));
}

/**
 * Lighter copies of each body (made by scripts/world-lod — geometry only,
 * same skin), worn by people who stand far from the camera: a light copy
 * (≈40–50% of the triangles) past 3 m on a phone / 10 m on a computer,
 * and a far copy (≈15%) past 6 m / 20 m, where a person is a few dozen
 * pixels tall. A busy room drew ≈50k triangles per person whatever their size on
 * screen: 10 people were half a million triangles on a phone. Swapping the
 * geometry keeps the one skeleton, motion and clothes. Adam and Lina have
 * copies too: the other learner often waits across a room.
 */
const LOD_MODELS = new Set(["npc-joe", "npc-leonard", "npc-brian", "npc-elizabeth", "npc-megan", "adam", "lina"]);

/** Checks only: ?lod=all puts everyone in the light copy, ?lod=far in the far one, ?lod=off nobody. */
function lodFlag(): "all" | "far" | "off" | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("lod");
  return v === "all" || v === "far" || v === "off" ? v : null;
}

/**
 * Where (metres from the camera) a person changes into the light and then
 * the far copy. Phones sooner: on a phone screen the light copy cannot be
 * told from the full one past a few metres (compared side by side, 25 Oct
 * 2026), so only whoever stands right by the camera — someone being talked
 * to — wears the full one. The far copy from 6 m (was 9): compared at four
 * times a phone's pixels in the café on 1 Nov 2026, a seated guest or Lina
 * at 5–7 m looked the same in both bar a slightly blockier hairline, and a
 * small room full of guests at that distance was ≈250k triangles of people.
 */
const lodSteps = () => (isTouchFirst() ? [3, 6] : [10, 20]);
/** Phones drop a person's lashes with the light copy; computers only with the far one. */
const lashesGoEarly = typeof window !== "undefined" && isTouchFirst();

const _cam = new Vector3();

type Level = 0 | 1 | 2;

function useLod(root: Group, model: string) {
  const flag = useMemo(lodFlag, []);
  const use = LOD_MODELS.has(model) && flag !== "off";
  // Always the same hook calls: the copies of a body that has none are never fetched.
  const light = useLoader(GLTFLoader, use ? `${BASE}${model}.lod.glb` : `${BASE}${model}.glb`, extend) as GLTF;
  const farOne = useLoader(GLTFLoader, use ? `${BASE}${model}.far.glb` : `${BASE}${model}.glb`, extend) as GLTF;
  const swaps = useMemo(() => {
    if (!use) return [];
    const named = (g: GLTF) => {
      const byName = new Map<string, BufferGeometry>();
      g.scene.traverse((o) => {
        if (!(o as Mesh).isMesh) return;
        const name = o.name.replace(/^mixamorig\d+/, "mixamorig");
        softHair(name, (o as Mesh).geometry);
        byName.set(name, (o as Mesh).geometry);
      });
      return byName;
    };
    const lite = named(light);
    const farG = named(farOne);
    const out: { mesh: Mesh; geo: [BufferGeometry, BufferGeometry, BufferGeometry] }[] = [];
    const corneas: Mesh[] = [];
    const smalls: Mesh[] = [];
    root.traverse((o) => {
      const m = o as Mesh;
      // Lashes go with the eye highlights: a hair-thin line, and a draw call of their own per person.
      if (m.name === "cornea" || /Eyelashes$/.test(m.name)) corneas.push(m);
      // Belts, ties and collars are a few pixels on a far person: they go with the far copy.
      if (/_(Belt|Tie|Collar)$/.test(m.name)) smalls.push(m);
      if (!(m as SkinnedMesh).isSkinnedMesh) return;
      const ok = (g?: BufferGeometry) => (g && g !== m.geometry && g.getAttribute("position")?.count ? g : undefined);
      const l = ok(lite.get(m.name));
      const f = ok(farG.get(m.name)) ?? l;
      if (l && f) out.push({ mesh: m, geo: [m.geometry, l, f] });
    });
    return out.length ? out.map((s, i) => ({ ...s, corneas: i === 0 ? corneas : [], smalls: i === 0 ? smalls : [] })) : [];
  }, [use, light, farOne, root]);
  const st = useMemo(() => ({ level: 0 as Level, first: true }), []);
  const steps = useMemo(lodSteps, []);
  useFrame(({ camera }) => {
    if (!swaps.length) return;
    let next: Level;
    if (flag === "all") next = 1;
    else if (flag === "far") next = 2;
    else {
      root.getWorldPosition(_pos);
      camera.getWorldPosition(_cam);
      const d = _pos.distanceTo(_cam);
      // A metre of give either way: nobody flickers between two copies at the line.
      // On the first frame there is no copy to hold on to: plain thresholds
      // (with the give, someone 3.7 m away kept the full copy for good).
      const at = (step: number, level: Level) => (st.first ? d > step : st.level >= level ? d > step - 1 : d > step + 1);
      next = at(steps[1], 2) ? 2 : at(steps[0], 1) ? 1 : 0;
    }
    if (next === st.level && !st.first) return;
    st.level = next;
    st.first = false;
    for (const s of swaps) {
      s.mesh.geometry = s.geo[next];
      // An eye's highlight (and its lashes) is a pixel or less that far off:
      // not worth its own draw. On a computer the lashes stay until the far copy.
      for (const c of s.corneas) c.visible = next === 0 || (!lashesGoEarly && next === 1 && c.name !== "cornea");
      for (const c of s.smalls) c.visible = next < 2;
    }
  });
  return st;
}

/** Shared per frame: the camera's view, to tell who is on screen. */
const _frustum = new Frustum();
const _vp = new Matrix4();
const _sphere = new Sphere();
const _at = new Vector3();
/** The frame the view above was taken for (the clock's time: the same for every person in one frame). */
let frustumFrame = -1;
/** Room around a person still counted as on screen: with shadows, theirs reaches in from beyond the edge. */
const VIEW_MARGIN = typeof window !== "undefined" && pickQuality().shadows ? 4 : 1.6;

function onScreen(camera: Camera, frame: number, at: Vector3): boolean {
  if (frame !== frustumFrame) {
    frustumFrame = frame;
    _vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_vp);
  }
  _sphere.center.set(at.x, at.y + 0.9, at.z);
  _sphere.radius = VIEW_MARGIN;
  return _frustum.intersectsSphere(_sphere);
}

/**
 * A face of one's own: the bodies carry face blend shapes (rounder or longer,
 * jaw, cheekbones, eyes, nose, mouth, chin — scripts/world-faces/morph.py);
 * each person sets them once. The light copies have none, and from that far
 * no one can tell.
 */
function setFace(root: Group, face: Record<string, number>) {
  root.traverse((o) => {
    const m = o as Mesh;
    const dict = m.morphTargetDictionary;
    if (!dict || !m.morphTargetInfluences) return;
    for (const [name, v] of Object.entries(face)) {
      const i = dict[name];
      if (i !== undefined) m.morphTargetInfluences[i] = v;
    }
  });
}

/** Where a body's mouth is (in its own mesh's units), found from the lips' blend shape. */
interface Mouth {
  /** Height of the line between the lips, the lips' depth there, half the mouth's width, and how far the lower lip drops fully open. */
  line: number;
  z: number;
  half: number;
  drop: number;
}

/**
 * An open mouth for a body that has none. The bodies carry a "fuller lips"
 * shape; where it moves the skin is where the lips are. From that: the line
 * between the lips, and a new blend shape that lowers the lower lip and chin
 * under it (most in the middle, nothing at the corners, fading down the
 * chin). Made once per loaded body, before anyone is cloned from it.
 */
function addMouthOpen(scene: Group): void {
  scene.traverse((o) => {
    const m = o as Mesh;
    const dict = m.morphTargetDictionary;
    if (!m.isMesh || !/Body/.test(m.name) || !dict || dict.mouthFull === undefined || dict.mouthOpen !== undefined || !m.morphTargetInfluences) return;
    const g = m.geometry;
    const pos = g.attributes.position;
    const full = g.morphAttributes.position?.[dict.mouthFull];
    if (!full) return;
    const n = pos.count;
    const w = new Float32Array(n);
    let wmax = 0;
    for (let i = 0; i < n; i++) {
      w[i] = Math.hypot(full.getX(i), full.getY(i), full.getZ(i));
      wmax = Math.max(wmax, w[i]);
    }
    if (!wmax) return;
    let sw = 0;
    let line = 0;
    let sx = 0;
    let front = -Infinity;
    for (let i = 0; i < n; i++) {
      if (w[i] < 0.3 * wmax) continue;
      sw += w[i];
      line += w[i] * pos.getY(i);
      sx += w[i] * pos.getX(i) ** 2;
      front = Math.max(front, pos.getZ(i));
    }
    line /= sw;
    const half = Math.sqrt(sx / sw) * 1.3;
    const lip = half * 0.4;
    // The line between the lips. Down the middle of the mouth, the inner edge
    // of the upper lip, the inner edge of the lower lip and the start of the
    // inside of the mouth all sit at one height: nowhere else do so many of
    // the lips' points share a height. (Depth does not find it: the bodies
    // carry the inside of a mouth, and creases above and below the lips are
    // as deep as the one between them.)
    const mid: { y: number; z: number }[] = [];
    for (let i = 0; i < n; i++) {
      const y = pos.getY(i);
      if (w[i] >= 0.12 * wmax && Math.abs(pos.getX(i)) <= half * 0.25 && Math.abs(y - line) <= lip * 1.25) mid.push({ y, z: pos.getZ(i) });
    }
    mid.sort((a, b) => a.y - b.y);
    const span = half * 0.035;
    let most = 0;
    let seam = front - lip * 0.5;
    for (let i = 0, j = 0; i < mid.length; i++) {
      while (j < mid.length && mid[j].y <= mid[i].y + span) j++;
      if (j - i > most) {
        most = j - i;
        line = mid[i].y;
        seam = -Infinity;
        for (let k = i; k < j; k++) seam = Math.max(seam, mid[k].z);
      }
    }
    // How deep the lips meet there: the furthest-forward skin at that height (whatever the lips' shape moves or not).
    for (let i = 0; i < n; i++) {
      if (Math.abs(pos.getX(i)) <= half * 0.25 && Math.abs(pos.getY(i) - line) <= span) seam = Math.max(seam, pos.getZ(i));
    }
    const drop = lip * 0.6;
    const delta = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const z = pos.getZ(i);
      if (z < front - half * 2.2) continue; // the face's front only, not the neck behind
      const u = pos.getX(i) / half;
      const v = (line - pos.getY(i)) / lip;
      if (v <= 0 || v > 8 || Math.abs(u) >= 1) continue;
      delta[i * 3 + 1] = -drop * (1 - u * u) ** 2 * Math.exp(-v / 3.5);
    }
    for (const key of Object.keys(g.morphAttributes)) g.morphAttributes[key].push(new BufferAttribute(key === "position" ? delta : new Float32Array(n * 3), 3));
    dict.mouthOpen = m.morphTargetInfluences.length;
    m.morphTargetInfluences.push(0);
    g.userData.mouth = { line, z: seam, half, drop } satisfies Mouth;
  });
}

const MOUTH_DARK = new MeshBasicMaterial({ color: "#2b0f10", transparent: true, opacity: 0.92, depthWrite: false });
const MOUTH_SHAPE = new CircleGeometry(1, 18);
const _mouthM = new Matrix4();
const _mouthT = new Matrix4();

/** The lips of one person: the blend shapes to move, and the dark of the open mouth behind them. */
interface Lips {
  m: SkinnedMesh;
  full: number;
  open: number;
  rest: number;
  mouth: Mouth;
  /** Mesh units → the head bone's own space (so the dark stays in the mouth as the head moves). */
  toHead: Matrix4;
  dark: Mesh;
}

function findLips(root: Group): Lips[] {
  const out: Lips[] = [];
  root.traverse((o) => {
    const m = o as SkinnedMesh;
    const dict = m.morphTargetDictionary;
    const mouth = m.geometry?.userData.mouth as Mouth | undefined;
    if (!m.isSkinnedMesh || !dict || dict.mouthOpen === undefined || !mouth || !m.morphTargetInfluences) return;
    const h = m.skeleton.bones.findIndex((b) => /Head$/.test(b.name));
    if (h < 0) return;
    const dark = new Mesh(MOUTH_SHAPE, MOUTH_DARK);
    dark.matrixAutoUpdate = false;
    dark.visible = false;
    dark.frustumCulled = false;
    dark.renderOrder = 2;
    m.skeleton.bones[h].add(dark);
    out.push({ m, full: dict.mouthFull, open: dict.mouthOpen, rest: m.morphTargetInfluences[dict.mouthFull], mouth, toHead: new Matrix4().multiplyMatrices(m.skeleton.boneInverses[h], m.bindMatrix), dark });
  });
  return out;
}

/** Set one person's mouth: how wide the lips (−1…1 about rest) and how open (0…1). */
function setLips(l: Lips, wide: number, open: number): void {
  const inf = l.m.morphTargetInfluences!;
  inf[l.full] = l.rest + wide;
  inf[l.open] = open;
  l.dark.visible = open > 0.08;
  if (!l.dark.visible) return;
  const gap = l.mouth.drop * open;
  _mouthT.makeScale(l.mouth.half * 0.62, gap * 0.5, 1).setPosition(0, l.mouth.line - gap * 0.5, l.mouth.z + l.mouth.half * 0.05);
  l.dark.matrix.copy(_mouthM.multiplyMatrices(l.toHead, _mouthT));
  l.dark.matrixWorldNeedsUpdate = true;
}

/**
 * How far the lips are from rest at this moment of a line, −1…1: syllables
 * at about five a second, uneven like speech (two rates beating), never a
 * steady pulse.
 */
export function lipBeat(t: number): number {
  return Math.sin(t * 31) * 0.6 + Math.sin(t * 19.3 + 1.1) * 0.4;
}

export default function RiggedBody({ model, rules, female, control, look, head, face, hair }: { model: string; rules: DressRule[]; female: boolean; control: MutableRefObject<BodyControl>; look?: LookTarget; head?: HeadShape; face?: Record<string, number>; hair?: HairStyle }) {
  // Fetch the light copy alongside the body, not after it (each load below waits for the one before).
  if (LOD_MODELS.has(model) && lodFlag() !== "off") {
    useLoader.preload(GLTFLoader, `${BASE}${model}.lod.glb`, extend);
    useLoader.preload(GLTFLoader, `${BASE}${model}.far.glb`, extend);
  }
  // The motions too: without this they only start downloading once the body
  // has arrived, and a learner's first look at Adam or Lina waits for both in turn.
  const clipUrls = CLIPS.map((n) => `${BASE}anim-${n === "walk" ? (female ? "walk-f" : "walk-m") : n}.glb`);
  useLoader.preload(GLTFLoader, clipUrls, extend);
  const person = useLoader(GLTFLoader, `${BASE}${model}.glb`, extend) as GLTF;
  const anims = useLoader(GLTFLoader, clipUrls, extend) as GLTF[];

  // Lina wears her grown hair everywhere she appears (the game, World 2, the entrance).
  const hairStyle = hair ?? (model === "lina" ? LINA_HAIR : undefined);
  const root = useMemo(() => {
    addMouthOpen(person.scene as Group);
    const r = cloneSkinned(person.scene) as Group;
    prepare(r, rules, strongPhone && (model === "lina" || model === "adam"));
    addCorneas(r);
    // This body wears another body's hair, and its lashes still point into
    // the hair picture it no longer has: they came out as thick black bands
    // round the eyes. Without lashes the eyes are clean.
    if (model === "npc-brian") {
      const lost: Mesh[] = [];
      r.traverse((o) => {
        if (/Eyelashes$/.test(o.name)) lost.push(o as Mesh);
      });
      for (const m of lost) m.removeFromParent();
    }
    if (head) {
      // No motion here moves a bone's scale (rotations only), so this holds.
      r.traverse((o) => {
        if ((o as Bone).isBone && /Head$/.test(o.name)) o.scale.set(...head);
      });
    }
    if (face) setFace(r, face);
    // Grown hair (hairEngine) in place of the model's own cards; fewer locks on phones.
    if (hairStyle) growHair(r, hairStyle, !isTouchFirst());
    cullable(r);
    return r;
  }, [person, rules, head, face, model, hairStyle]);
  const lod = useLod(root, model);
  const lips = useMemo(() => findLips(root), [root]);
  const lipAmount = useRef(0);

  const { mixer, actions } = useMemo(() => {
    const mx = new AnimationMixer(root);
    const acts = {} as Record<Clip, AnimationAction>;
    CLIPS.forEach((n, i) => {
      const clip = inPlace(anims[i].animations[0], n === "idle" || n === "walk" || n === "run" || n === "talk" || n === "sit" || n === "look");
      clip.name = n;
      const a = mx.clipAction(clip);
      if (ONCE.has(n)) {
        a.setLoop(LoopOnce, 1);
        a.clampWhenFinished = false;
      } else a.setLoop(LoopRepeat, Infinity);
      acts[n] = a;
    });
    return { mixer: mx, actions: acts };
  }, [root, anims]);

  // Leaving a room frees this person's GPU state. Each clone has skeletons
  // of its own, and every skeleton uploads a bone texture; <primitive> is
  // never disposed by React Three Fiber, so these piled up visit after visit
  // (≈30 small float textures per room on a phone, measured 25 Oct 2026).
  useEffect(
    () => () => {
      mixer.stopAllAction();
      mixer.uncacheRoot(root);
      const seen = new Set<unknown>();
      root.traverse((o) => {
        const sk = (o as SkinnedMesh).skeleton;
        if ((o as SkinnedMesh).isSkinnedMesh && sk && !seen.has(sk)) {
          seen.add(sk);
          sk.dispose();
        }
      });
    },
    [mixer, root],
  );

  // Tied to `root` (not a one-time []): when `model` changes at runtime
  // (World2's Adam/Lina swap) `root`/`mixer`/`actions` are rebuilt for the
  // new body, but a `st` surviving from the old one would still say
  // `base === c.clip` ("idle" === "idle") and skip ever calling .play() on
  // the new mixer's actions — the new skeleton would sit in its raw bind
  // pose (a T-pose) forever, since nothing had started a clip on it. A
  // fresh `st` per `root` forces that first .play() every time the body
  // underneath changes.
  const st = useMemo(() => ({ base: null as Clip | null, once: null as Clip | null, onceEnd: 0, t: 0, yaw: 0, pitch: 0, pending: 0, odd: false }), [root]);
  const bones = useMemo(() => {
    let head: Bone | null = null;
    let neck: Bone | null = null;
    root.traverse((o) => {
      if (!(o as Bone).isBone) return;
      if (/Head$/.test(o.name)) head = o as Bone;
      else if (/Neck$/.test(o.name)) neck = o as Bone;
    });
    return { head: head as Bone | null, neck: neck as Bone | null };
  }, [root]);

  useEffect(
    () => () => {
      mixer.stopAllAction();
    },
    [mixer],
  );

  useFrame(({ camera, clock }, dt) => {
    const c = control.current;
    const d = Math.min(dt, 0.1);
    st.t += d;
    // A one-off: fade it in over the loop, then hand back.
    if (c.once) {
      const a = actions[c.once];
      a.reset().setEffectiveWeight(1).fadeIn(0.15).play();
      if (st.base) actions[st.base].fadeOut(0.15);
      st.once = c.once;
      st.onceEnd = st.t + a.getClip().duration - 0.25;
      c.once = null;
    }
    if (st.once && st.t >= st.onceEnd) {
      actions[st.once].fadeOut(0.25);
      st.once = null;
      if (st.base) actions[st.base].reset().fadeIn(0.25).play();
    }
    if (!st.once && st.base !== c.clip) {
      const to = actions[c.clip];
      to.reset().setEffectiveWeight(1).fadeIn(st.base ? 0.3 : 0).play();
      if (st.base) actions[st.base].fadeOut(0.3);
      st.base = c.clip;
    } else if (st.once) st.base = c.clip;
    actions.walk.timeScale = c.clip === "walk" ? c.rate : 1;
    actions.run.timeScale = c.clip === "run" ? c.rate : 1;
    // Posing a skeleton is the people's main cost on the processor. Nobody
    // sees a pose off screen: it waits there. Far off (a few dozen pixels
    // tall), every other frame is plenty.
    st.pending = Math.min(st.pending + d, 0.1);
    if (!onScreen(camera, clock.elapsedTime, root.getWorldPosition(_at))) return;
    st.odd = !st.odd;
    if (lod.level === 2 && st.odd) return;
    mixer.update(st.pending);
    st.pending = 0;
    // The mouth: opening and closing with the syllables while a line is said, easing shut after it.
    if (lips.length && (c.speaking || lipAmount.current > 0.001)) {
      lipAmount.current += ((c.speaking ? 1 : 0) - lipAmount.current) * Math.min(1, d * 12);
      const beat = lipBeat(st.t);
      for (const l of lips) setLips(l, beat * 0.35 * lipAmount.current, Math.max(0, beat * 0.5 + 0.45) * lipAmount.current);
    }

    // Look at the learner when they are near and in front; otherwise back.
    const { head, neck } = bones;
    if (!head || !look) return;
    let yaw = 0;
    let pitch = 0;
    const tgt = look.current.position;
    root.updateWorldMatrix(true, false);
    head.getWorldPosition(_pos);
    const dx = tgt.x - _pos.x;
    const dz = tgt.z - _pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 5 && dist > 0.35 && !st.once) {
      root.getWorldDirection(_fwd);
      const facing = Math.atan2(_fwd.x, _fwd.z);
      let delta = Math.atan2(dx, dz) - facing;
      delta = Math.atan2(Math.sin(delta), Math.cos(delta));
      // Only what is in front: nobody turns their head right round.
      if (Math.abs(delta) < 1.9) {
        yaw = Math.max(-1.05, Math.min(1.05, delta));
        // Eyes at about 1.55 m: a small nod up or down toward them.
        pitch = Math.max(-0.35, Math.min(0.3, -Math.atan2((tgt.y ?? 0) + 1.55 - _pos.y, dist)));
      }
    }
    const k = 1 - Math.exp(-d * 4);
    st.yaw += (yaw - st.yaw) * k;
    st.pitch += (pitch - st.pitch) * k;
    if (Math.abs(st.yaw) < 0.002 && Math.abs(st.pitch) < 0.002) return;
    if (neck) lookToward(neck, st.yaw * 0.4, st.pitch * 0.3);
    lookToward(head, st.yaw * 0.6, st.pitch * 0.7);
  });

  return <primitive object={root} />;
}
