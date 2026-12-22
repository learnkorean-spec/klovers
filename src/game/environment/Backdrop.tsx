import { useMemo } from "react";
import { BackSide, Color, ShaderMaterial, SphereGeometry, Vector3 } from "three";
import { FOLIAGE_TIME, MAT } from "../config/materials";
import Batch from "./Batch";
import { Kit, jitter, tree } from "./kit";
import { pickQuality } from "../systems/quality";
import { isTouchFirst } from "../systems/webgl";

/**
 * What lies beyond the walls, shared by every room: a warm late-afternoon
 * sky, a ring of broadleaf trees just past the rooftops, and low hills far
 * off in the haze. It is what turns "a floor with walls" into "a place in a
 * landscape" — the background layer of every view — for five draw calls.
 */

export const SKY = {
  zenith: "#5B8FCB",
  mid: "#F3D7B6",
  horizon: "#F8D8AC",
} as const;

/** One sky dome for all rooms. */
const SKY_GEOMETRY = new SphereGeometry(100, 24, 16);
/** Where the sun stands (World.tsx's sun light): the sky glows around it. */
export const SUN_DIR = new Vector3(14, 7.6, 4.5).normalize();
/** Phones draw the clouds from fewer layers of noise. */
const PHONE_SKY = typeof window !== "undefined" && isTouchFirst();

/**
 * The sky, painted per pixel in one draw: a clear blue overhead falling to
 * peach at the horizon, a low sun with a soft core and a wide halo, and real
 * clouds — heaps of cumulus and a high thin veil, laid on a level sheet so
 * they shrink and crowd toward the horizon as a real cloud deck does. Each is
 * lit from the sun's side (warm), shaded away from it (mauve), and edged with
 * light where it stands in front of the glow. They drift slowly.
 *
 * Drawn after the solid things, so nothing is spent on sky that a roof hides.
 */
const SKY_MATERIAL = new ShaderMaterial({
  side: BackSide,
  depthWrite: false,
  fog: false,
  toneMapped: false,
  defines: { OCTAVES: PHONE_SKY ? 4 : 6 },
  uniforms: {
    zenith: { value: new Color(SKY.zenith) },
    mid: { value: new Color(SKY.mid) },
    horizon: { value: new Color(SKY.horizon) },
    sunDir: { value: SUN_DIR },
    time: FOLIAGE_TIME,
  },
  vertexShader: `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: `
    uniform vec3 zenith; uniform vec3 mid; uniform vec3 horizon; uniform vec3 sunDir; uniform float time;
    varying vec3 vDir;
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float noise(vec2 p) {
      vec2 i = floor(p); vec2 f = fract(p);
      f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
    }
    const mat2 TURN = mat2(1.6, 1.2, -1.2, 1.6);
    // Billows: rounded heaps with sharp creases between, as cumulus has.
    float heaps(vec2 p) {
      float v = 0.0; float a = 0.5;
      for (int i = 0; i < OCTAVES; i++) {
        float n = noise(p);
        v += a * (i < 2 ? n : 1.0 - abs(n * 2.0 - 1.0));
        p = TURN * p + 3.7; a *= 0.5;
      }
      return v;
    }
    void main() {
      vec3 d = normalize(vDir);
      float t = max(d.y, 0.0);
      float s = max(dot(d, sunDir), 0.0);
      vec3 c = t < 0.1 ? mix(horizon, mid, t / 0.1) : mix(mid, zenith, pow(min(1.0, (t - 0.1) / 0.42), 0.62));
      // The side away from the sun is a cooler, deeper blue.
      c = mix(c, c * vec3(0.80, 0.90, 1.06), 0.55 * smoothstep(0.3, -0.9, dot(d, sunDir)) * smoothstep(0.02, 0.3, t));
      vec3 sunC = vec3(1.0, 0.76, 0.45);
      c += sunC * (pow(s, 5.0) * 0.16 + pow(s, 48.0) * 0.3 + pow(s, 900.0) * 1.6);

      if (d.y > 0.015) {
        vec2 sheet = d.xz / (d.y + 0.16);
        vec2 drift = vec2(time * 0.0035, time * 0.0012);
        vec2 p = sheet * 0.92 + drift + vec2(4.3, 1.9);
        vec2 toSun = normalize(sunDir.xz);
        float body = heaps(p);
        // Big gaps of clear sky between banks of cloud.
        float cover = noise(p * 0.42 + 11.0) * 0.4;
        float dens = smoothstep(0.60, 0.80, body + cover - 0.05);
        // Thinner toward the sun = lit; thicker = in its own shade.
        float ahead = heaps(p + toSun * 0.16);
        float lit = clamp(0.62 + (body - ahead) * 3.2, 0.0, 1.0);
        vec3 warm = vec3(1.0, 0.87, 0.72);
        vec3 cool = vec3(0.52, 0.46, 0.50);
        vec3 cloud = mix(cool, warm, lit);
        cloud = mix(cloud, cloud * 0.86, smoothstep(0.6, 1.0, dens) * (1.0 - lit));
        cloud += sunC * pow(s, 8.0) * (1.0 - dens) * 0.8;
        // Far clouds sink into the haze.
        float air = smoothstep(0.015, 0.2, d.y);
        cloud = mix(horizon, cloud, 0.35 + 0.65 * air);
        // High thin veil, combed by the wind.
        vec2 q = mat2(0.86, 0.5, -0.5, 0.86) * sheet;
        float veil = noise(q * vec2(0.7, 3.2) + drift * 2.0) * noise(q * vec2(1.9, 9.0) + 5.0);
        c = mix(c, vec3(1.0, 0.90, 0.80), smoothstep(0.3, 0.8, veil) * 0.22 * air);
        c = mix(c, cloud, dens * smoothstep(0.015, 0.09, d.y) * 0.96);
      }
      c = mix(c, horizon * 1.02, exp(-abs(d.y) * 20.0) * 0.6);
      c += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
      gl_FragColor = vec4(c, 1.0);
      #include <colorspace_fragment>
    }`,
});

const kits = new Map<string, Kit>();

/**
 * Trees on a rectangle just outside the room's built edge (hx × hz half
 * sizes), plus far hills. Built once per room and kept.
 */
function backdropKit(id: string, hx: number, hz: number): Kit {
  const hit = kits.get(id);
  if (hit) return hit;
  const k = new Kit();
  let seed = id.length * 13;
  const ring = (ox: number, oz: number, spacing: number, scale: number) => {
    const per = 2 * (ox + oz);
    const n = Math.floor((per * 2) / spacing);
    for (let i = 0; i < n; i++) {
      seed++;
      const d = (i / n) * per * 2;
      let x = -ox;
      let z = oz - (d - ox * 4 - oz * 2);
      if (d < ox * 2) {
        x = -ox + d;
        z = -oz;
      } else if (d < ox * 2 + oz * 2) {
        x = ox;
        z = -oz + (d - ox * 2);
      } else if (d < ox * 4 + oz * 2) {
        x = ox - (d - ox * 2 - oz * 2);
        z = oz;
      }
      tree(k, x + jitter(seed, 1.2), z + jitter(seed * 3, 1.2), scale * (1 + jitter(seed * 5, 0.25)), false, seed, true);
    }
  };
  // Seoul is a city: its blocks of buildings stand where the tree rings would.
  if (id === "seoul-namsan") {
    // On top of Namsan: Seoul spread out far below the lookout. The wooded
    // hill falls away under the terrace to the city floor 30 m down; then
    // apartment slabs and office blocks (windows painted by MAT.cityBlock)
    // out to the haze, taller downtown (north, behind the tower) and across
    // the Han river, which crosses the south with its bridges. Built at a
    // reduced scale (MAT.cityBlock's storeys are scaled to match) so the
    // whole city stays far below eye level inside the haze.
    const FLOOR = -30;
    const R0 = 30;
    const R1 = 88;
    const RIVER_Z = [56, 66] as const;
    const phone = pickQuality().maxTexture <= 1024;
    k.add("leafDark", "ballLow", [0, FLOOR, 0], [62, 56, 62]);
    // The city floor: streets every 10 m, boulevards every 30 m (MAT.cityGround).
    k.add("cityGround", "cyl", [0, FLOOR - 0.5, 0], [R1 * 2 + 30, 1, R1 * 2 + 30]);
    // Woods on the hillside: dark crowns in the slope.
    const woods = phone ? 60 : 110;
    for (let i = 0; i < woods; i++) {
      seed++;
      const a = jitter(seed, Math.PI);
      const t = Math.abs(jitter(seed * 3, 1));
      const r = 13 + t * 17;
      const y = FLOOR + 28 * Math.sqrt(Math.max(0, 1 - (r / 31) ** 2));
      const sz = 2.4 + Math.abs(jitter(seed * 5, 1)) * 1.6;
      // The crowns nearest the rail (seen from just above) are whole ragged
      // canopies; further down the slope one cheap clump each is enough.
      if (r < 19) k.add(i % 3 ? "farLeafDark" : "farLeaf", i % 2 ? "crownA" : "crownB", [Math.sin(a) * r, y - sz * 0.35, Math.cos(a) * r], [sz * 1.05, sz * 0.75, sz * 1.05], [0, a, 0]);
      else k.add(i % 3 ? "leafDark" : "leaf", "leafyLow", [Math.sin(a) * r, y, Math.cos(a) * r], [sz, sz * 0.8, sz], [0, a, 0]);
    }
    k.box("river", [0, FLOOR + 0.05, (RIVER_Z[0] + RIVER_Z[1]) / 2], [R1 * 2 + 20, 0.1, RIVER_Z[1] - RIVER_Z[0]]);
    // Bridges carry three of the north–south streets over the river.
    for (const bx of [-40, -10, 20]) {
      k.box("stoneWarm", [bx, FLOOR + 0.9, (RIVER_Z[0] + RIVER_Z[1]) / 2], [1.6, 0.3, RIVER_Z[1] - RIVER_Z[0] + 4]);
      for (let j = 0; j < 4; j++) k.box("stoneWarm", [bx, FLOOR + 0.4, RIVER_Z[0] + 1.2 + j * 2.5], [0.6, 0.9, 0.5]);
    }
    const inRiver = (z: number, m = 2) => z > RIVER_Z[0] - m && z < RIVER_Z[1] + m;
    // Some city blocks are parks: lawn and trees, no buildings.
    const park = (cx: number, cz: number) => jitter(cx * 31.7 + cz * 17.3 + 5, 1) > 0.56;
    for (let cx = -9; cx < 9; cx++) {
      for (let cz = -9; cz < 9; cz++) {
        const mx = cx * 10 + 5;
        const mz = cz * 10 + 5;
        const r = Math.hypot(mx, mz);
        if (r < R0 + 3 || r > R1 || inRiver(mz, 6) || !park(cx, cz)) continue;
        k.box("moss", [mx, FLOOR + 0.03, mz], [8.2, 0.06, 8.2]);
        const n = phone ? 4 : 7;
        for (let j = 0; j < n; j++) {
          const sd = cx * 97 + cz * 13 + j * 7;
          const sz = 1.3 + Math.abs(jitter(sd, 0.6));
          k.add(j % 3 ? "leaf" : "leafDark", "leafyLow", [mx + jitter(sd * 3, 3.4), FLOOR + sz * 0.45, mz + jitter(sd * 5, 3.4)], [sz, sz * 0.9, sz], [0, sd, 0]);
        }
      }
    }
    // Keep a footprint (half sizes hx, hz along world x, z) inside its city
    // block, clear of the streets and pavements; returns null if it can't.
    const fit = (x: number, hx: number): number | null => {
      const lo = Math.floor(x / 10) * 10;
      const mlo = lo % 30 === 0 ? 1.45 : 1.05;
      const mhi = (lo + 10) % 30 === 0 ? 1.45 : 1.05;
      const min = lo + mlo + hx;
      const max = lo + 10 - mhi - hx;
      if (min > max) return null;
      return Math.min(max, Math.max(min, x));
    };
    // Things on a roof, offset (lx, lz) in the block's own frame.
    const onRoof = (x: number, z: number, yaw: number, top: number, lx: number, lz: number) => {
      const c = Math.cos(yaw);
      const sn = Math.sin(yaw);
      return [x + c * lx + sn * lz, top, z - sn * lx + c * lz] as [number, number, number];
    };
    let placed = 0;
    for (let i = 0; i < 3000 && placed < 760; i++) {
      seed++;
      const a = jitter(seed, Math.PI);
      const r = R0 + Math.abs(jitter(seed * 3, 1)) * (R1 - R0);
      let x = Math.sin(a) * r;
      let z = Math.cos(a) * r;
      if (inRiver(z) || park(Math.floor(x / 10), Math.floor(z / 10))) continue;
      const downtown = (z < -30 && Math.abs(x) < 40) || (z > RIVER_Z[1] + 2 && Math.abs(x) < 45);
      const kind = Math.abs(jitter(seed * 5, 1));
      const quarter = Math.round(a / (Math.PI / 2));
      const yaw = quarter * (Math.PI / 2) + jitter(seed * 13, 0.06);
      let w: number, d: number, h: number;
      let slab = false;
      if (downtown && kind < 0.45) {
        w = 3 + kind * 3;
        d = w * (0.8 + Math.abs(jitter(seed * 9, 0.3)));
        h = 10 + Math.abs(jitter(seed * 7, 1)) * 12;
      } else if (kind < 0.6) {
        // Apartment slabs (아파트), long and thin.
        w = 5.5 + Math.abs(jitter(seed * 9, 1)) * 2.2;
        d = 1.3;
        h = 8 + Math.abs(jitter(seed * 7, 1)) * 7;
        slab = true;
      } else {
        w = 2 + Math.abs(jitter(seed * 9, 1)) * 2.4;
        d = w * (0.7 + Math.abs(jitter(seed * 11, 0.4)));
        h = 2.4 + Math.abs(jitter(seed * 7, 1)) * 4.5;
      }
      // Nearer the hill the blocks are lower, so the slope still reads.
      h *= 0.65 + 0.35 * Math.min(1, (r - R0) / 20);
      const turned = Math.abs(quarter) % 2 === 1;
      const ex = (turned ? d : w) / 2 + 0.15;
      const ez = (turned ? w : d) / 2 + 0.15;
      const fx = fit(x, ex);
      const fz = fit(z, ez);
      if (fx === null || fz === null || inRiver(fz)) continue;
      x = fx;
      z = fz;
      placed++;
      k.add("cityBlock", "box", [x, FLOOR + h / 2, z], [w, h, d], [0, yaw, 0]);
      // Rooftops: lift and stair houses on the apartment slabs; a plant room
      // or a water tank on most other roofs.
      const top = FLOOR + h;
      const roofKind = Math.abs(jitter(seed * 17, 1));
      if (slab) {
        for (const s of [-0.26, 0.26]) k.add("cityBlock", "box", onRoof(x, z, yaw, top + 0.45, s * w, 0), [0.7, 0.9, d * 0.8], [0, yaw, 0]);
      } else if (roofKind < 0.5) {
        const pw = Math.min(w * 0.4, 1.4);
        const pd = Math.min(d * 0.45, 1.2);
        k.add("cityBlock", "box", onRoof(x, z, yaw, top + 0.4, jitter(seed * 19, w * 0.18), jitter(seed * 23, d * 0.15)), [pw, 0.8, pd], [0, yaw, 0]);
      } else if (roofKind < 0.85 && !downtown) {
        k.add("steel", phone ? "cylLow" : "cyl", onRoof(x, z, yaw, top + 0.24, w * 0.22, -d * 0.18), [0.42, 0.48, 0.42]);
      }
    }
  } else if (id !== "seoul-journey" && id !== "seoul-market") {
    ring(hx + 3.5, hz + 3.5, 4.2, 1.35);
    // The outer ring mostly shows as crowns over the inner one: phones space
    // it wider (≈25% fewer far trees, ≈10k fewer triangles a room).
    ring(hx + 9, hz + 9, pickQuality().maxTexture <= 1024 ? 7.2 : 5.5, 1.8);
  }
  // Far hills: soft rounded ridges, blued and faded by the haze.
  // (On Namsan they stand beyond the city, rising from its floor 30 m down.)
  const namsan = id === "seoul-namsan";
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + jitter(i, 0.15);
    const r = (namsan ? 100 : 70) + jitter(i * 7, namsan ? 4 : 10);
    const s = (namsan ? 46 : 30) + jitter(i * 3, 10);
    const base = namsan ? -30 : -s * 0.12;
    k.add("hill", "ridge", [Math.sin(a) * r, base, Math.cos(a) * r], [s, s * (namsan ? 0.75 : 0.5) + jitter(i * 11, 4), s * 0.7], [0, a, 0]);
  }
  kits.set(id, k);
  return k;
}

export default function Backdrop({ id, hx, hz }: { id: string; hx: number; hz: number }) {
  const kit = useMemo(() => backdropKit(id, hx, hz), [id, hx, hz]);
  return (
    <>
      <mesh geometry={SKY_GEOMETRY} material={SKY_MATERIAL} renderOrder={5} frustumCulled={false} dispose={null} />
      {/* Flat ground out to the hills — except on Namsan, where the city lies below. */}
      {id !== "seoul-namsan" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
          <circleGeometry args={[96, 32]} />
          <primitive object={MAT.stone} attach="material" />
        </mesh>
      )}
      <Batch kit={kit} />
    </>
  );
}
