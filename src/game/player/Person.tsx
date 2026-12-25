import { useEffect, useMemo, type MutableRefObject } from "react";
import { useLoader } from "@react-three/fiber";
import { Color, Euler, MeshStandardMaterial, Quaternion, Skeleton, Vector3, type AnimationClip, type Bone, type Group, type Material, type Mesh, type Object3D, type SkinnedMesh } from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import { hash, type PersonLook } from "../npc/looks";
import { isTouchFirst } from "../systems/webgl";
import { closeUp, LIGHT, useWorn } from "./pictures";
import { clipUrls, CLIPS, extend, inPlace, KEEPS_HEIGHT, lipBeat, named, PEOPLE, useBodyMotion, type BodyControl, type Clip, type LookTarget } from "./bodyMotion";

/**
 * A person: Adam, Lina, or one of the world's people. A face and an outfit
 * (two files) on one skeleton, moved by the shared motions. Their eyes blink
 * and wander, they smile a little when the learner comes near, and their lips
 * follow what they say with real mouth shapes.
 *
 * Files: public/assets/world/people/v3, made by scripts/world-people from the
 * Microsoft Rocketbox library (MIT). A head is one mesh, one picture and a
 * few strands (≈3 500 triangles), an outfit one mesh and one picture
 * (≈4 500): a fifth of the bodies before them, and three draws a person
 * instead of seven. Which size of picture is worn when: pictures.ts. These
 * files are cached for a year: a changed one goes in a new folder (v4).
 */
const BASE = `${PEOPLE}v3/`;
const nameOf = (look: Pick<PersonLook, "face" | "fit">): [string, string] => [`${BASE}head-${look.face}`, `${BASE}fit-${look.fit}`];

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

/** The tone every head, neck and hand was brought to when the files were made (scripts/world-people). */
const MADE_TONE = new Color("#D9AE90");
/** Real skin gives back less light than its colour on a chart (blue least). */
const SKIN_LIGHT = [0.78, 0.7, 0.64];
/** Photographed cloth is a touch bright for this sun. */
const CLOTH_LIGHT = 0.86;

interface Regions {
  top?: [number, number, number] | null;
  low?: [number, number, number] | null;
}

/**
 * One material for a whole outfit or head. The picture's alpha says what each
 * spot is (skin 232, upper garment 200, lower garment 168, anything else 255):
 * skin takes the person's tone and lets light sink in, garments may be dyed
 * keeping their folds and pattern, and the eyes are wet.
 */
function dress(mat: MeshStandardMaterial, look: PersonLook, kind: "head" | "fit", regions: Regions) {
  const tone = new Color(look.tone);
  const skinTint = [tone.r / MADE_TONE.r, tone.g / MADE_TONE.g, tone.b / MADE_TONE.b].map((v, i) => v * SKIN_LIGHT[i]);
  const lum = (c: [number, number, number]) => Math.max(0.01, 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]);
  const dye = (hex: string | undefined, ref?: [number, number, number] | null) => {
    const c = new Color(hex ?? "#ffffff");
    return { value: hex && ref ? [c.r, c.g, c.b, lum(ref)] : [0, 0, 0, 0] };
  };
  const top = dye(look.top, regions.top);
  const low = dye(look.low, regions.low);
  tweak(mat, `person-${kind}`, (shader) => {
    shader.uniforms.vlSkin = { value: skinTint };
    shader.uniforms.vlTop = top;
    shader.uniforms.vlLow = low;
    shader.fragmentShader = `uniform vec3 vlSkin;
uniform vec4 vlTop;
uniform vec4 vlLow;
float vlIsSkin = 0.0;
vec3 vlDye( vec3 c, vec4 to ) {
  float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) );
  return to.w > 0.0 ? to.rgb * clamp( pow( l / to.w, 0.8 ), 0.25, 1.9 ) : c;
}
${shader.fragmentShader}`
      .replace(
        "#include <map_fragment>",
        `vec4 vlTex = texture2D( map, vMapUv );
  vlIsSkin = 1.0 - smoothstep( 0.03, 0.055, abs( vlTex.a - 0.910 ) );
  float vlIsTop = 1.0 - smoothstep( 0.03, 0.055, abs( vlTex.a - 0.784 ) );
  float vlIsLow = 1.0 - smoothstep( 0.03, 0.055, abs( vlTex.a - 0.659 ) );
  vec3 vlC = vlTex.rgb;
  vlC = mix( vlC, vlDye( vlC, vlTop ), vlIsTop );
  vlC = mix( vlC, vlDye( vlC, vlLow ), vlIsLow );
  vlC = mix( vlC * ${kind === "fit" ? CLOTH_LIGHT.toFixed(2) : "1.0"}, vlC * vlSkin, vlIsSkin );
  diffuseColor.rgb *= vlC;`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `float roughnessFactor = mix( ${kind === "fit" ? "0.84" : "0.66"}, 0.5, vlIsSkin );${
          kind === "head"
            ? `
  // The eyeballs have a corner of the picture to themselves.
  if ( vMapUv.x > 0.21 && vMapUv.x < 0.345 && vMapUv.y > 0.855 ) roughnessFactor = 0.12;`
            : ""
        }`,
      )
      .replace(
        "#include <lights_physical_pars_fragment>",
        `#include <lights_physical_pars_fragment>
void RE_Direct_Person( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
  float ndl = dot( geometryNormal, directLight.direction );
  vec3 wrap = vec3( 0.40, 0.15, 0.07 );
  vec3 soft = clamp( ( vec3( ndl ) + wrap ) / ( ( 1.0 + wrap ) * ( 1.0 + wrap ) ), 0.0, 1.0 );
  reflectedLight.directDiffuse += vlIsSkin * max( soft - clamp( ndl, 0.0, 1.0 ), vec3( 0.0 ) ) * directLight.color * BRDF_Lambert( material.diffuseColor );
}
#undef RE_Direct
#define RE_Direct RE_Direct_Person`,
      )
      .replace(
        "#include <opaque_fragment>",
        `{
  float vlEdge = 1.0 - clamp( dot( normalize( normal ), normalize( vViewPosition ) ), 0.0, 1.0 );
  outgoingLight += vlIsSkin * diffuseColor.rgb * vec3( 0.30, 0.07, 0.03 ) * vlEdge * vlEdge;
  outgoingLight += ( 1.0 - vlIsSkin ) * diffuseColor.rgb * reflectedLight.indirectDiffuse * vlEdge * vlEdge * vlEdge * 1.4;
}
#include <opaque_fragment>`,
      );
  });
  // Less than on painted bodies: on dark cloth it drew an outline.
  rim(mat, 0.06);
}

const plain = (name: string) => name.replace(/^mixamorig\d*:?/, "mixamorig");

/** The outfit's own skeleton, wearing the head as well. */
function build(head: GLTF, fit: GLTF, look: PersonLook): Group {
  const root = cloneSkinned(fit.scene) as Group;
  const bones = new Map<string, Bone>();
  root.traverse((o) => {
    o.name = plain(o.name);
    if ((o as Bone).isBone) bones.set(o.name, o as Bone);
  });
  const parts: SkinnedMesh[] = [];
  (cloneSkinned(head.scene) as Group).traverse((o) => {
    if ((o as SkinnedMesh).isSkinnedMesh) parts.push(o as SkinnedMesh);
  });
  for (const m of parts) {
    const same = m.skeleton.bones.map((b) => bones.get(plain(b.name)) ?? b);
    root.add(m);
    m.bind(new Skeleton(same, m.skeleton.boneInverses), m.bindMatrix);
  }
  const sharp = isTouchFirst() ? 4 : 12;
  root.traverse((o) => {
    const m = o as Mesh;
    if (!m.isMesh || !(m.material instanceof MeshStandardMaterial)) return;
    const mat = m.material.clone();
    m.castShadow = true;
    m.receiveShadow = true;
    for (const t of [mat.map, mat.normalMap]) {
      if (t && t.anisotropy < sharp) {
        t.anisotropy = sharp;
        t.needsUpdate = true;
      }
    }
    if (/Hair|Glasses/.test(m.name)) {
      // Strands and lashes, cut out of cards: soft edges, and no shadows on one
      // another (a fringe came out with a black band). Lina's long hair does
      // take them, or a back turned to the sun glows at the ends.
      mat.alphaTest = 0.4;
      mat.alphaToCoverage = true;
      mat.transparent = false;
      mat.depthWrite = true;
      m.receiveShadow = look.face === "lina";
      m.castShadow = /Hair/.test(m.name);
      tweak(mat, "strands", (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", "#undef DOUBLE_SIDED\n#include <normal_fragment_begin>\n#define DOUBLE_SIDED");
      });
    } else {
      mat.transparent = false;
      dress(mat, look, /Head/.test(m.name) ? "head" : "fit", (mat.userData.regions ?? {}) as Regions);
    }
    m.material = mat;
  });
  cullable(root);
  return root;
}

/**
 * The shared motions were made on another skeleton: its hips stand higher and
 * its legs are longer. Heights are carried over leg for leg, so feet stay on
 * the ground and seats stay under the seated. Once for all men, once for all women.
 */
const fitted = new Map<boolean, AnimationClip[]>();
/** They were also made for broader bodies, with room under the arms: these are let down by so much (radians). */
const ARMS_IN: Partial<Record<Clip, number>> = { idle: 0.17, look: 0.14, walk: 0.09, run: 0.05, talk: 0.24 };
const FORWARD = new Vector3(0, 0, 1);
const _v = new Vector3();
const _q = new Quaternion();
const _r = new Quaternion();
const _s = new Quaternion();
const SIDE = new Vector3(1, 0, 0);
function motionsFor(female: boolean, anims: GLTF[], root: Object3D): AnimationClip[] {
  const hit = fitted.get(female);
  if (hit) return hit;
  const stand = (o: Object3D) => {
    o.updateMatrixWorld(true);
    const y = { Hips: 0, LeftUpLeg: 0, LeftFoot: 0 };
    o.traverse((b) => {
      const k = /(Hips|LeftUpLeg|LeftFoot)$/.exec(b.name)?.[1] as keyof typeof y | undefined;
      if (k) y[k] = b.getWorldPosition(_v).y;
    });
    return y;
  };
  const mine = stand(root);
  const arms = new Map<string, Quaternion>();
  root.traverse((b) => {
    const side = /(Left|Right)Arm$/.exec(b.name)?.[1];
    if (side && b.parent) arms.set(side, b.parent.getWorldQuaternion(new Quaternion()));
  });
  const clips = CLIPS.map((n, i) => {
    const theirs = stand(anims[i].scene);
    const k = (mine.LeftUpLeg - mine.LeftFoot) / (theirs.LeftUpLeg - theirs.LeftFoot);
    const c = named(inPlace(anims[i].animations[0], KEEPS_HEIGHT.has(n)), n);
    const slack = ARMS_IN[n];
    // Talking, it lifts the chin (up to 21° measured): a nod brings the eyes back to whoever listens.
    const nod = n === "talk" ? _s.setFromAxisAngle(SIDE, 0.2) : null;
    for (const t of c.tracks) {
      if (nod && /[^d]Head\.quaternion$/.test(t.name)) for (let j = 0; j < t.values.length; j += 4) _r.fromArray(t.values, j).multiply(nod).toArray(t.values, j);
      const arm = slack && /(Left|Right)Arm\.quaternion$/.exec(t.name);
      if (arm) {
        // About the way the person faces, seen from the shoulder.
        const shoulder = arms.get(arm[1])!;
        _q.setFromAxisAngle(FORWARD, arm[1] === "Left" ? -slack : slack);
        const turn = shoulder.clone().invert().multiply(_q).multiply(shoulder);
        for (let j = 0; j < t.values.length; j += 4) _r.fromArray(t.values, j).premultiply(turn).toArray(t.values, j);
      }
      if (!/Hips\.position$/.test(t.name)) continue;
      for (let j = 0; j < t.values.length; j += 3) {
        t.values[j] *= k;
        t.values[j + 1] = (t.values[j + 1] - (theirs.Hips - theirs.LeftUpLeg) - theirs.LeftFoot) * k + mine.LeftFoot + (mine.Hips - mine.LeftUpLeg);
        t.values[j + 2] *= k;
      }
    }
    return c;
  });
  fitted.set(female, clips);
  return clips;
}

/** The same motion with left and right changed over (these skeletons are mirror images of themselves). */
const flipped = new WeakMap<AnimationClip[], AnimationClip[]>();
const FLIPS = new Set<string>(["talk", "idle", "look", "wave"]);
function mirrored(clips: AnimationClip[]): AnimationClip[] {
  const hit = flipped.get(clips);
  if (hit) return hit;
  const out = clips.map((clip) => {
    if (!FLIPS.has(clip.name)) return clip;
    const c = clip.clone();
    for (const t of c.tracks) {
      t.name = t.name.replace(/Left|Right/, (s) => (s === "Left" ? "Right" : "Left"));
      const v = t.values;
      if (/\.quaternion$/.test(t.name))
        for (let i = 0; i < v.length; i += 4) {
          v[i + 1] = -v[i + 1];
          v[i + 2] = -v[i + 2];
        }
      else if (/\.position$/.test(t.name)) for (let i = 0; i < v.length; i += 3) v[i] = -v[i];
    }
    return c;
  });
  flipped.set(clips, out);
  return out;
}

/**
 * The same "talk" motion, with the arms, forearms and hands turned a little
 * less or a little more than they were captured: some people talk with
 * small, close hands, others wave them wider — not everyone gesturing the
 * one way. `root` gives each bone's own bind pose (nothing has animated it
 * yet at mount); the keyframes of every other person sharing a body cache
 * the same way `mirrored` does, this time keyed by how much they turn (scale).
 */
const GESTURE_BONES = /(Left|Right)(Arm|ForeArm|Hand)$/;
const eased = new WeakMap<AnimationClip[], Map<number, AnimationClip[]>>();
/**
 * How far a keyframe turns a bone from its own resting pose, as one turn
 * about one axis (never 0: three.js's own slerp refuses to run past its
 * target, so making a gesture bigger — not just smaller — needs the angle
 * itself, scaled, not an interpolation toward it). Reads `rest` and `q`,
 * writes nothing of theirs; the result comes back in its own quaternion.
 */
const _turn = new Quaternion();
const _delta = new Quaternion();
const _axis = new Vector3();
function gestureDelta(rest: Quaternion, q: Quaternion, scale: number): Quaternion {
  _turn.copy(rest).invert().multiply(q); // the turn from rest to q, in rest's own turned frame
  const w = Math.min(1, Math.max(-1, _turn.w));
  const s = Math.sqrt(Math.max(0, 1 - w * w));
  if (s < 1e-6) return q; // too small a turn to have an axis: leave it as it was
  const angle = 2 * Math.acos(w);
  _axis.set(_turn.x / s, _turn.y / s, _turn.z / s);
  _delta.setFromAxisAngle(_axis, angle * scale);
  return _turn.copy(rest).multiply(_delta);
}
function gestured(clips: AnimationClip[], root: Object3D, scale: number): AnimationClip[] {
  if (scale === 1) return clips;
  let bySize = eased.get(clips);
  if (!bySize) eased.set(clips, (bySize = new Map()));
  const hit = bySize.get(scale);
  if (hit) return hit;
  const rest = new Map<string, Quaternion>();
  root.traverse((o) => {
    if (GESTURE_BONES.test(o.name)) rest.set(o.name, (o as Bone).quaternion.clone());
  });
  const q = new Quaternion();
  const out = clips.map((clip) => {
    if (clip.name !== "talk") return clip;
    const c = clip.clone();
    for (const t of c.tracks) {
      const m = /^(.*)\.quaternion$/.exec(t.name);
      const bone = m && rest.get(m[1]);
      if (!bone) continue;
      const v = t.values;
      for (let j = 0; j < v.length; j += 4) {
        q.fromArray(v, j);
        gestureDelta(bone, q, scale).toArray(v, j);
      }
    }
    return c;
  });
  bySize.set(scale, out);
  return out;
}
/** A few sizes of gesture, so the crowd isn't all the one scale: smaller, their own, or a little bigger. */
const GESTURE_SIZES = [0.85, 0.93, 1, 1, 1.08, 1.15];

type Shape = "blink" | "aa" | "ee" | "oo" | "smile" | "brow" | "face1" | "face2" | "face3" | "face4";
const _e = new Euler();

/** The parts of a face that move, and how to move them. */
function faceOf(root: Group) {
  const meshes: Mesh[] = [];
  const eyes: { bone: Bone; rest: Quaternion }[] = [];
  root.traverse((o) => {
    if ((o as Mesh).morphTargetDictionary) meshes.push(o as Mesh);
    if ((o as Bone).isBone && /Eye$/.test(o.name)) eyes.push({ bone: o as Bone, rest: o.quaternion.clone() });
  });
  return {
    set(name: Shape, v: number) {
      for (const m of meshes) {
        const i = m.morphTargetDictionary![name];
        if (i !== undefined && m.morphTargetInfluences) m.morphTargetInfluences[i] = v;
      }
    },
    turnEyes(yaw: number, pitch: number) {
      _q.setFromEuler(_e.set(pitch, yaw, 0));
      for (const e of eyes) e.bone.quaternion.copy(e.rest).multiply(_q);
    },
  };
}

/** Beyond this (metres) no one can see a blink. */
const FACE_NEAR = 9;

export default function Person({ look: who, control, watch, own = false }: { look: PersonLook; control: MutableRefObject<BodyControl>; watch?: LookTarget; /** The body the learner plays. */ own?: boolean }) {
  const [headName, fitName] = nameOf(who);
  const headUrl = `${headName}.${LIGHT}.glb`;
  const fitUrl = `${fitName}.${LIGHT}.glb`;
  const motions = clipUrls(who.female);
  // Side by side, not one after the other; and each on its own, so a head two people share is loaded once.
  useLoader.preload(GLTFLoader, headUrl, extend);
  useLoader.preload(GLTFLoader, fitUrl, extend);
  useLoader.preload(GLTFLoader, motions, extend);
  const head = useLoader(GLTFLoader, headUrl, extend) as GLTF;
  const fit = useLoader(GLTFLoader, fitUrl, extend) as GLTF;
  const anims = useLoader(GLTFLoader, motions, extend) as GLTF[];

  const root = useMemo(() => build(head, fit, who), [head, fit, who]);
  useWorn([
    { url: headUrl, gltf: head },
    { url: fitUrl, gltf: fit },
  ]);
  const clips = useMemo(() => motionsFor(who.female, anims, fit.scene), [who.female, anims, fit]);
  const face = useMemo(() => {
    const f = faceOf(root);
    who.shape.forEach((v, i) => f.set(`face${i + 1}` as Shape, v));
    f.set("smile", who.smile);
    return f;
  }, [root, who]);
  // No two people talk alike: half of them lead with the other hand, each at a pace of their own,
  // and their hands move by a size of their own (small and close, or wide) when they talk.
  const manner = useMemo(() => {
    const h = hash(`${who.face}|${who.fit}|${who.tone}|${who.shape[0]}`);
    return {
      mirror: h % 2 === 1,
      pace: 0.86 + ((h >>> 3) % 100) / 100 * 0.3,
      start: ((h >>> 9) % 100) / 100,
      gestureSize: GESTURE_SIZES[(h >>> 15) % GESTURE_SIZES.length],
    };
  }, [who]);
  const live = useMemo(() => ({ blinkAt: 1 + Math.random() * 4, talk: 0, smile: who.smile, near: false, eyeAt: 0, yaw: 0, pitch: 0, toYaw: 0, toPitch: 0 }), [who]);

  // Finer pictures while the camera is close.
  const close = useMemo(() => {
    const parts: { material: MeshStandardMaterial; url: string }[] = [];
    root.traverse((o) => {
      const url = o.name === "KR_Head" ? headName : o.name === "KR_Fit" ? fitName : null;
      if (url) parts.push({ material: (o as Mesh).material as MeshStandardMaterial, url });
    });
    return closeUp(parts, own);
  }, [root, headName, fitName, own]);
  useEffect(
    () => () => {
      close.end();
      // Their own materials (the pictures and shapes are shared: pictures.ts).
      root.traverse((o) => {
        const m = o as Mesh;
        if (m.isMesh) (m.material as Material).dispose();
      });
    },
    [close, root],
  );

  const sized = useMemo(() => gestured(clips, root, manner.gestureSize), [clips, root, manner.gestureSize]);
  useBodyMotion(root, manner.mirror ? mirrored(sized) : sized, control, watch, {
    manner,
    rest: (at, camera) => {
      const d = camera.getWorldPosition(_v).distanceTo(at);
      live.near = d < FACE_NEAR;
      close.at(d);
      return d > (isTouchFirst() ? 7 : 20);
    },
    face: (c, d, t) => {
      if (!live.near) return;
      // Lids: shut and open in about a sixth of a second, every few seconds, sometimes twice.
      if (t > live.blinkAt + 0.17) live.blinkAt = t + (Math.random() < 0.15 ? 0.12 : 2 + Math.random() * 4.5);
      const b = (t - live.blinkAt) / 0.17;
      face.set("blink", b > 0 && b < 1 ? Math.sin(b * Math.PI) : 0);
      // Eyes: small quick moves, like anyone's; steadier on whoever stands in front.
      let apart = 9;
      if (watch) {
        const p = watch.current.position;
        root.getWorldPosition(_v);
        apart = Math.hypot(p.x - _v.x, p.z - _v.z);
      }
      if (t > live.eyeAt) {
        const wide = apart < 3.5 ? 0.05 : 0.2;
        live.eyeAt = t + 0.5 + Math.random() * 2.2;
        live.toYaw = (Math.random() - 0.5) * 2 * wide;
        live.toPitch = (Math.random() - 0.5) * wide;
      }
      const quick = 1 - Math.exp(-d * 28);
      live.yaw += (live.toYaw - live.yaw) * quick;
      live.pitch += (live.toPitch - live.pitch) * quick;
      face.turnEyes(live.yaw, live.pitch);
      // Lips: open on the beat of the syllables, rounding and spreading in between.
      live.talk += ((c.speaking ? 1 : 0) - live.talk) * Math.min(1, d * 12);
      if (live.talk > 0.002) {
        const open = Math.max(0, lipBeat(t) * 0.5 + 0.42) * live.talk;
        const kind = Math.sin(t * 7.3) * 0.5 + Math.sin(t * 4.1 + 2) * 0.5;
        face.set("aa", open * 0.55);
        face.set("ee", open * Math.max(0, kind) * 0.8);
        face.set("oo", open * Math.max(0, -kind) * 0.8);
        face.set("brow", Math.max(0, Math.sin(t * 1.7)) * 0.4 * live.talk);
      } else {
        face.set("aa", 0);
        face.set("ee", 0);
        face.set("oo", 0);
      }
      const want = c.speaking ? who.smile * 0.6 : apart < 3.4 ? Math.min(0.85, who.smile + 0.35) : who.smile;
      live.smile += (want - live.smile) * Math.min(1, d * 3);
      face.set("smile", live.smile);
    },
  });

  return <primitive object={root} />;
}
