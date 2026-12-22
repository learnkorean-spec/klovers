import {
  type Camera,
  ClampToEdgeWrapping,
  DepthTexture,
  type DirectionalLight,
  HalfFloatType,
  LinearFilter,
  Matrix4,
  Mesh,
  NearestFilter,
  NoBlending,
  OrthographicCamera,
  BufferGeometry,
  Float32BufferAttribute,
  type PerspectiveCamera,
  RGBAFormat,
  type Scene,
  ShaderMaterial,
  SRGBColorSpace,
  UnsignedByteType,
  UnsignedIntType,
  Vector2,
  Vector3,
  type WebGLRenderer,
  WebGLRenderTarget,
} from "three";

/**
 * The desktop finish. The scene is drawn once, into a picture of our own
 * instead of straight to the canvas, and the finish works from that picture
 * and its depth:
 *
 * - contact shade where things meet (under eaves and benches, in corners, at
 *   the feet of people), measured from the depth alone;
 * - sunbeams: the air between the eye and each thing, lit wherever the sun's
 *   own shadow map says the light gets through — so beams fall past eaves,
 *   gates and trees where they really would;
 * - a small glow round what is truly bright, crisper detail, a soft darker
 *   edge to the frame.
 *
 * Phones skip it (systems/quality.ts).
 *
 * The picture is kept exactly as the canvas would show it (tone-mapped per
 * material, sRGB, multisampled): three treats a target marked as an XR one
 * like the screen. An ordinary target tone-maps nothing or everything, and
 * the brand yellow, the signs and the sky must not be (tried 15 Oct 2026).
 *
 * Until 23 Dec 2026 the shade came from a second drawing of the whole scene
 * with a normals-only material. Thin things drawn front and back at one depth
 * (garden leaves) and shapes without normals (the café's window views) came
 * out of it solid black, and it cost every triangle twice.
 */
export interface Post {
  render: () => void;
  /** Size in CSS pixels; drawn at the renderer's own pixel ratio. */
  setSize: (w: number, h: number) => void;
  dispose: () => void;
}

const VERTEX = `
varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`;

/** Distance in front of the eye (positive metres) from a stored depth. */
const DEPTH = `
uniform sampler2D tDepth;
uniform float near;
uniform float far;
float eyeZ( vec2 uv ) {
  float d = texture2D( tDepth, uv ).x;
  return near * far / ( far - d * ( far - near ) );
}`;

const NOISE = `
float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }`;

/** Shade (r), sunbeam light (g) and distance (b), at half size. */
const TRACE = `
precision highp float;
varying vec2 vUv;
${DEPTH}
${NOISE}
uniform vec2 texel;
uniform vec2 halfTan;
uniform mat4 camWorld;
uniform sampler2D sunMap;
uniform mat4 sunMatrix;
uniform vec3 sunDir;
uniform float beams;

vec3 eyeAt( vec2 uv ) {
  float z = eyeZ( uv );
  return vec3( ( uv * 2.0 - 1.0 ) * halfTan * z, -z );
}
float unpackDepth( vec4 v ) { return dot( v, vec4( 255.0 / 256.0, 255.0 / 65536.0, 255.0 / 16777216.0, 1.0 / 16777216.0 ) ); }

void main() {
  vec3 p = eyeAt( vUv );
  float z = -p.z;
  float n0 = ign( gl_FragCoord.xy );
  float shade = 1.0;
  if ( z < 60.0 ) {
    // The surface's facing, from whichever neighbours lie on the same thing.
    vec3 r = eyeAt( vUv + vec2( texel.x, 0.0 ) ) - p;
    vec3 l = p - eyeAt( vUv - vec2( texel.x, 0.0 ) );
    vec3 t = eyeAt( vUv + vec2( 0.0, texel.y ) ) - p;
    vec3 b = p - eyeAt( vUv - vec2( 0.0, texel.y ) );
    vec3 dx = abs( r.z ) < abs( l.z ) ? r : l;
    vec3 dy = abs( t.z ) < abs( b.z ) ? t : b;
    vec3 n = normalize( cross( dx, dy ) );
    // How much of the space within a metre is filled, near and far taps.
    float reach = min( 0.95 / z / halfTan.y * 0.5, 0.22 );
    float sum = 0.0;
    float turn = n0 * 6.2831853;
    for ( int i = 0; i < 14; i ++ ) {
      float f = ( float( i ) + 0.6 ) / 14.0;
      float a = float( i ) * 2.39996323 + turn;
      vec2 o = vec2( cos( a ), sin( a ) ) * f * f * reach;
      o.x *= halfTan.y / halfTan.x;
      vec3 v = eyeAt( vUv + o ) - p;
      float vv = dot( v, v );
      float vn = dot( v, n ) - 0.012 - z * 0.0015;
      float fall = max( 0.0, 1.0 - vv / 0.9 );
      sum += max( 0.0, vn ) / ( sqrt( vv ) + 0.02 ) * fall * fall;
    }
    shade = clamp( 1.0 - sum * 0.25, 0.0, 1.0 );
    shade = mix( shade, 1.0, smoothstep( 35.0, 60.0, z ) );
  }

  float lit = 0.0;
  if ( beams > 0.0 ) {
    vec3 eye = camWorld[ 3 ].xyz;
    vec3 ray = mat3( camWorld ) * p;
    float len = length( ray );
    vec3 dir = ray / len;
    float run = min( len, 26.0 );
    const int STEPS = 18;
    float stepLen = run / float( STEPS );
    for ( int i = 0; i < STEPS; i ++ ) {
      vec3 at = eye + dir * ( ( float( i ) + n0 ) * stepLen );
      vec4 s = sunMatrix * vec4( at, 1.0 );
      vec3 c = s.xyz / s.w;
      float open = 1.0;
      if ( c.x > 0.0 && c.x < 1.0 && c.y > 0.0 && c.y < 1.0 && c.z < 1.0 ) open = step( c.z - 0.0015, unpackDepth( texture2D( sunMap, c.xy ) ) );
      // Dust hangs low: the light in the air thins out with height.
      lit += open * stepLen * exp( -max( at.y, 0.0 ) * 0.22 );
    }
    // Air scatters forward: beams are strong looking toward the sun, faint away from it.
    float mu = dot( dir, sunDir );
    float g = 0.62;
    float phase = ( 1.0 - g * g ) / pow( 1.0 + g * g - 2.0 * g * mu, 1.5 );
    lit = lit * ( 0.16 + phase * 0.5 ) * beams;
  }
  gl_FragColor = vec4( shade, lit, z, 1.0 );
}`;

/** Smooths the grain of the trace along one axis, never across an edge. */
const BLUR = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tTrace;
uniform vec2 dir;
void main() {
  vec4 c = texture2D( tTrace, vUv );
  vec2 sum = c.rg;
  float w = 1.0;
  for ( int i = -4; i <= 4; i ++ ) {
    if ( i == 0 ) continue;
    vec4 s = texture2D( tTrace, vUv + dir * float( i ) );
    float k = exp( -float( i * i ) * 0.09 ) * exp( -abs( s.b - c.b ) / ( 0.03 * c.b + 0.02 ) );
    sum += s.rg * k;
    w += k;
  }
  gl_FragColor = vec4( sum / w, c.b, 1.0 );
}`;

/** The bright parts, softly cut out, at quarter size. */
const BRIGHT = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform vec2 texel;
void main() {
  vec3 c = vec3( 0.0 );
  for ( int x = 0; x < 2; x ++ ) for ( int y = 0; y < 2; y ++ ) c += texture2D( tScene, vUv + ( vec2( x, y ) - 0.5 ) * 2.0 * texel ).rgb;
  c *= 0.25;
  float l = max( c.r, max( c.g, c.b ) );
  float whole = min( c.r, min( c.g, c.b ) );
  // Bright AND near white-hot: a yellow sign or a pale wall is not a light.
  float k = smoothstep( 0.93, 1.0, l ) * smoothstep( 0.5, 0.85, whole );
  gl_FragColor = vec4( c * k, 1.0 );
}`;

const GLOW = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform vec2 dir;
void main() {
  vec3 c = texture2D( tScene, vUv ).rgb * 0.16;
  for ( int i = 1; i <= 7; i ++ ) {
    float w = 0.135 * exp( -float( i * i ) * 0.055 );
    c += ( texture2D( tScene, vUv + dir * float( i ) ).rgb + texture2D( tScene, vUv - dir * float( i ) ).rgb ) * w;
  }
  gl_FragColor = vec4( c, 1.0 );
}`;

const FINISH = `
precision highp float;
varying vec2 vUv;
uniform sampler2D tScene;
uniform sampler2D tTrace;
uniform sampler2D tGlow;
uniform vec2 texel;
uniform vec2 traceTexel;
uniform float mode;
${DEPTH}
${NOISE}
void main() {
  vec3 c = texture2D( tScene, vUv ).rgb;
  // Crisper: a little contrast against the four neighbours, held inside
  // their range so no edge grows a halo.
  vec3 n = texture2D( tScene, vUv + vec2( 0.0, texel.y ) ).rgb;
  vec3 s = texture2D( tScene, vUv - vec2( 0.0, texel.y ) ).rgb;
  vec3 e = texture2D( tScene, vUv + vec2( texel.x, 0.0 ) ).rgb;
  vec3 w = texture2D( tScene, vUv - vec2( texel.x, 0.0 ) ).rgb;
  vec3 lo = min( c, min( min( n, s ), min( e, w ) ) );
  vec3 hi = max( c, max( max( n, s ), max( e, w ) ) );
  c = clamp( c + ( c * 4.0 - n - s - e - w ) * 0.16, lo, hi );

  // Shade and beams from the half-size trace, taken from the same surface.
  float z = eyeZ( vUv );
  vec2 tr = vec2( 0.0 );
  float tw = 0.0;
  for ( int x = 0; x < 2; x ++ ) for ( int y = 0; y < 2; y ++ ) {
    vec4 q = texture2D( tTrace, vUv + ( vec2( x, y ) - 0.5 ) * traceTexel );
    float k = 1.0 / ( 0.002 + abs( q.b - z ) / z );
    tr += q.rg * k;
    tw += k;
  }
  tr /= tw;
  // Things in full sun keep more of their light; shade leans warm, not black.
  float bright = dot( c, vec3( 0.3, 0.59, 0.11 ) );
  float shade = mix( tr.x, 1.0, 0.45 * smoothstep( 0.55, 0.95, bright ) );
  c *= mix( vec3( 0.16, 0.12, 0.11 ), vec3( 1.0 ), shade );

  vec3 beam = vec3( 1.0, 0.86, 0.62 ) * ( 1.0 - exp( -tr.y ) );
  c = 1.0 - ( 1.0 - c ) * ( 1.0 - beam );
  c += texture2D( tGlow, vUv ).rgb * vec3( 1.0, 0.93, 0.82 ) * 0.2 * ( 1.0 - c );

  vec2 q = vUv - 0.5;
  c *= 1.0 - 0.34 * smoothstep( 0.16, 0.62, dot( q, q ) * 1.15 );
  c += ( ign( gl_FragCoord.xy ) - 0.5 ) / 255.0;
  if ( mode > 0.5 ) c = vec3( mode < 1.5 ? tr.x : 1.0 - exp( -tr.y ) );
  gl_FragColor = vec4( c, 1.0 );
}`;

/** Checks only: ?post=ao shows the shade by itself, ?post=beam the sunbeams. */
function checkMode(): number {
  if (typeof window === "undefined") return 0;
  const v = new URLSearchParams(window.location.search).get("post");
  return v === "ao" ? 1 : v === "beam" ? 2 : 0;
}

/** Null where the browser cannot draw into the targets this needs: the world then draws as before. */
export function createPost(gl: WebGLRenderer, scene: Scene, camera: Camera, w: number, h: number): Post | null {
  if (!gl.extensions.has("EXT_color_buffer_float") && !gl.extensions.has("EXT_color_buffer_half_float")) return null;
  const cam = camera as PerspectiveCamera;

  const depth = new DepthTexture(4, 4, UnsignedIntType);
  const picture = new WebGLRenderTarget(4, 4, {
    samples: 4,
    type: UnsignedByteType,
    format: RGBAFormat,
    colorSpace: SRGBColorSpace,
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthTexture: depth,
    stencilBuffer: false,
  });
  // "Draw into this as if it were the screen" (see the note at the top).
  (picture as WebGLRenderTarget & { isXRRenderTarget?: boolean }).isXRRenderTarget = true;
  // Kept as plain bytes: the values are already display values, so nothing
  // may decode them on the way back (and both sides of the resolve match).
  picture.texture.internalFormat = "RGBA8";
  const flat = { minFilter: NearestFilter, magFilter: NearestFilter, type: HalfFloatType, format: RGBAFormat, depthBuffer: false, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping } as const;
  const traceA = new WebGLRenderTarget(4, 4, flat);
  const traceB = new WebGLRenderTarget(4, 4, flat);
  const soft = { minFilter: LinearFilter, magFilter: LinearFilter, type: UnsignedByteType, format: RGBAFormat, depthBuffer: false } as const;
  const glowA = new WebGLRenderTarget(4, 4, soft);
  const glowB = new WebGLRenderTarget(4, 4, soft);

  const pass = (fragmentShader: string, uniforms: Record<string, { value: unknown }>) =>
    new ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false });
  const near = { value: 0.1 };
  const far = { value: 120 };
  const trace = pass(TRACE, {
    tDepth: { value: depth },
    near,
    far,
    texel: { value: new Vector2() },
    halfTan: { value: new Vector2(1, 1) },
    camWorld: { value: new Matrix4() },
    sunMap: { value: null },
    sunMatrix: { value: new Matrix4() },
    sunDir: { value: new Vector3(14, 7.6, 4.5).normalize() },
    beams: { value: 0 },
  });
  const blur = pass(BLUR, { tTrace: { value: null }, dir: { value: new Vector2() } });
  const bright = pass(BRIGHT, { tScene: { value: picture.texture }, texel: { value: new Vector2() } });
  const glow = pass(GLOW, { tScene: { value: null }, dir: { value: new Vector2() } });
  const finish = pass(FINISH, {
    tScene: { value: picture.texture },
    tTrace: { value: traceA.texture },
    tGlow: { value: glowA.texture },
    tDepth: { value: depth },
    near,
    far,
    texel: { value: new Vector2() },
    traceTexel: { value: new Vector2() },
    mode: { value: checkMode() },
  });

  // One triangle over the whole screen.
  const tri = new BufferGeometry();
  tri.setAttribute("position", new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  tri.setAttribute("uv", new Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
  const quad = new Mesh(tri, trace);
  quad.frustumCulled = false;
  const flatCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const draw = (m: ShaderMaterial, to: WebGLRenderTarget | null) => {
    quad.material = m;
    gl.setRenderTarget(to);
    gl.render(quad, flatCam);
  };

  let sun: DirectionalLight | null = null;
  const findSun = () => {
    if (sun?.parent && sun.castShadow) return sun;
    sun = null;
    // Lights sit at the top of the scene (World.tsx).
    for (const o of scene.children) {
      const l = o as DirectionalLight;
      if (l.isDirectionalLight && l.castShadow) sun = l;
    }
    return sun;
  };

  const setSize = (sw: number, sh: number) => {
    const ratio = gl.getPixelRatio();
    const pw = Math.max(1, Math.round(sw * ratio));
    const ph = Math.max(1, Math.round(sh * ratio));
    // The soft layers never need more than about 1.2 million pixels.
    const k = Math.min(0.5, Math.sqrt(1.2e6 / (pw * ph)));
    const tw = Math.max(1, Math.round(pw * k));
    const th = Math.max(1, Math.round(ph * k));
    const gw = Math.max(1, Math.round(pw / 4));
    const gh = Math.max(1, Math.round(ph / 4));
    picture.setSize(pw, ph);
    traceA.setSize(tw, th);
    traceB.setSize(tw, th);
    glowA.setSize(gw, gh);
    glowB.setSize(gw, gh);
    (trace.uniforms.texel.value as Vector2).set(1 / tw, 1 / th);
    (bright.uniforms.texel.value as Vector2).set(1 / pw, 1 / ph);
    (finish.uniforms.texel.value as Vector2).set(1 / pw, 1 / ph);
    (finish.uniforms.traceTexel.value as Vector2).set(1 / tw, 1 / th);
  };
  setSize(w, h);

  return {
    setSize,
    render: () => {
      gl.setRenderTarget(picture);
      gl.render(scene, camera);
      const info = gl.info.autoReset;
      // The finish's own little draws are not counted with the scene's.
      gl.info.autoReset = false;
      const shadowAuto = gl.shadowMap.autoUpdate;
      gl.shadowMap.autoUpdate = false;

      near.value = cam.near;
      far.value = cam.far;
      const t = Math.tan(((cam.fov ?? 50) * Math.PI) / 360) / (cam.zoom || 1);
      (trace.uniforms.halfTan.value as Vector2).set(t * (cam.aspect || 1), t);
      (trace.uniforms.camWorld.value as Matrix4).copy(cam.matrixWorld);
      const s = findSun();
      const map = s?.shadow.map?.texture ?? null;
      trace.uniforms.sunMap.value = map;
      trace.uniforms.beams.value = map ? 0.02 : 0;
      if (s && map) (trace.uniforms.sunMatrix.value as Matrix4).copy(s.shadow.matrix);

      draw(trace, traceA);
      for (const spread of [1, 1.6]) {
        blur.uniforms.tTrace.value = traceA.texture;
        (blur.uniforms.dir.value as Vector2).set(spread / traceA.width, 0);
        draw(blur, traceB);
        blur.uniforms.tTrace.value = traceB.texture;
        (blur.uniforms.dir.value as Vector2).set(0, spread / traceA.height);
        draw(blur, traceA);
      }
      draw(bright, glowA);
      for (const spread of [1.2, 3.2]) {
        glow.uniforms.tScene.value = glowA.texture;
        (glow.uniforms.dir.value as Vector2).set(spread / glowA.width, 0);
        draw(glow, glowB);
        glow.uniforms.tScene.value = glowB.texture;
        (glow.uniforms.dir.value as Vector2).set(0, spread / glowA.height);
        draw(glow, glowA);
      }
      draw(finish, null);
      gl.info.autoReset = info;
      gl.shadowMap.autoUpdate = shadowAuto;
    },
    dispose: () => {
      for (const t of [picture, traceA, traceB, glowA, glowB]) t.dispose();
      depth.dispose();
      for (const m of [trace, blur, bright, glow, finish]) m.dispose();
      tri.dispose();
    },
  };
}
