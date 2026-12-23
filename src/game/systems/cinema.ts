import { ShaderChunk } from "three";

/**
 * The world's film look, built into three's own shader pieces so that every
 * material on every device gets it with no extra pass and no extra draw:
 *
 * - Air: distance takes on the colour of the sky it is seen against. Toward
 *   the low sun the haze glows warm, away from it it turns a cool blue, so a
 *   street has depth instead of one flat beige veil.
 * - Sun shadows that behave like real ones: crisp where a thing touches the
 *   ground, softer the further the shadow falls from what casts it (a table
 *   leg against a roof's eave). Phones use a shorter version.
 * - Grade: a touch more colour, cool shade against warm light. Unlit brand
 *   yellow, signs and sky are not tone-mapped, so they stay exact.
 *
 * Runs once, on import, before any material is compiled.
 */

/** Unit vector toward the sun (World.tsx's sun light at 14, 7.6, 4.5). */
const SUN = "vec3(0.8458, 0.4591, 0.2719)";

const FOG_PARS_VERTEX = `
#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogRay;
#endif
`;

const FOG_VERTEX = `
#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  // Eye to here, in world directions (the view matrix only turns and moves).
  vFogRay = mvPosition.xyz * mat3( viewMatrix );
#endif
`;

const FOG_FRAGMENT = `
#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  {
    float sunward = dot( normalize( vFogRay ), ${SUN} );
    vec3 air = fogColor;
    air = mix( air, vec3( 0.70, 0.78, 0.88 ), 0.55 * smoothstep( 0.25, -0.85, sunward ) );
    air = mix( air, vec3( 1.0, 0.90, 0.71 ), 0.7 * pow( max( sunward, 0.0 ), 3.0 ) );
    // A thin first layer of air from a dozen metres on, then the far haze.
    float near = 0.34 * ( 1.0 - exp( - max( vFogDepth - 11.0, 0.0 ) * 0.024 ) );
    gl_FragColor.rgb = mix( gl_FragColor.rgb, air, max( fogFactor, near ) );
  }
#endif
`;

/**
 * Contact-hardening sun shadow. \`shadowRadius\` carries how wide the soft edge
 * grows, in shadow-map units per unit of shadow depth (World.tsx sets it from
 * the room's size); a stock radius (≥ 0.5) falls back to a sensible one.
 */
const softShadow = (search: number, taps: number) => `
  vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
  float klvGrow = shadowRadius < 0.5 ? shadowRadius : 0.05;
  float klvTurn = 6.2831853 * fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
  float klvReach = max( 2.0 * texelSize.x, klvGrow * 0.16 );
  // How the lit surface itself slopes away under the filter: without this a
  // wide soft edge finds the floor shading itself.
  vec3 klvX = dFdx( shadowCoord.xyz );
  vec3 klvY = dFdy( shadowCoord.xyz );
  float klvDet = klvX.x * klvY.y - klvX.y * klvY.x;
  vec2 klvSlope = abs( klvDet ) > 1e-12 ? vec2( klvY.y * klvX.z - klvX.y * klvY.z, klvX.x * klvY.z - klvY.x * klvX.z ) / klvDet : vec2( 0.0 );
  klvSlope *= min( 1.0, 3.5 / max( length( klvSlope ), 1e-4 ) );
  float klvSum = 0.0;
  float klvHits = 0.0;
  for ( int i = 0; i < ${search}; i ++ ) {
    // The first look is straight at the sun, the rest close in and thin out:
    // spread evenly they slipped past an arm or a post, and its shadow came
    // out as black and white grains.
    float r = float( i ) / ${(search - 1).toFixed(1)};
    float a = float( i ) * 2.39996323 + klvTurn;
    vec2 o = vec2( cos( a ), sin( a ) ) * r * r * klvReach;
    float d = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + o ) ) - dot( klvSlope, o );
    if ( d < shadowCoord.z - 0.0006 ) { klvSum += d; klvHits += 1.0; }
  }
  // Open sun and deep shade need no more than the first look.
  if ( klvHits < 0.5 ) shadow = 1.0;
  else {
    float klvWide = clamp( ( shadowCoord.z - klvSum / klvHits ) * klvGrow, 1.1 * texelSize.x, klvReach );
    shadow = 0.0;
    for ( int i = 0; i < ${taps}; i ++ ) {
      float r = sqrt( ( float( i ) + 0.5 ) / ${taps.toFixed(1)} );
      float a = float( i ) * 2.39996323 + klvTurn;
      vec2 o = vec2( cos( a ), sin( a ) ) * r * klvWide;
      shadow += texture2DCompare( shadowMap, shadowCoord.xy + o, shadowCoord.z + dot( klvSlope, o ) );
    }
    shadow *= ${(1 / taps).toFixed(6)};
  }
`;

const GRADE = `
  color = saturate( color );
  float klvL = dot( color, vec3( 0.2126, 0.7152, 0.0722 ) );
  color = mix( vec3( klvL ), color, 1.1 );
  color *= mix( vec3( 0.93, 0.99, 1.08 ), vec3( 1.025, 1.0, 0.965 ), smoothstep( 0.02, 0.45, klvL ) );
  return saturate( color );
`;

let done = false;

/** Exported for checks: every piece found its place in this version of three. */
export function installCinema(phone: boolean): { shadow: boolean; grade: boolean } {
  const result = { shadow: true, grade: true };
  if (done) return result;
  done = true;
  const chunk = ShaderChunk as unknown as Record<string, string>;
  chunk.fog_pars_vertex = FOG_PARS_VERTEX;
  chunk.fog_vertex = FOG_VERTEX;
  chunk.fog_pars_fragment = chunk.fog_pars_fragment.replace("varying float vFogDepth;", "varying float vFogDepth;\n\tvarying vec3 vFogRay;");
  chunk.fog_fragment = FOG_FRAGMENT;

  const from = chunk.shadowmap_pars_fragment.indexOf("#elif defined( SHADOWMAP_TYPE_PCF_SOFT )");
  const to = chunk.shadowmap_pars_fragment.indexOf("#elif defined( SHADOWMAP_TYPE_VSM )", from);
  if (from > 0 && to > from) {
    chunk.shadowmap_pars_fragment =
      chunk.shadowmap_pars_fragment.slice(0, from) + "#elif defined( SHADOWMAP_TYPE_PCF_SOFT )\n" + (phone ? softShadow(4, 7) : softShadow(9, 18)) + chunk.shadowmap_pars_fragment.slice(to);
  } else result.shadow = false;

  // (The built three.js carries no comments: match on code only.)
  const aces = /(vec3 ACESFilmicToneMapping\([\s\S]*?)return saturate\( color \);/;
  if (aces.test(chunk.tonemapping_pars_fragment)) chunk.tonemapping_pars_fragment = chunk.tonemapping_pars_fragment.replace(aces, (_, head: string) => head + GRADE);
  else result.grade = false;
  return result;
}
