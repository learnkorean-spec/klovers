import type { Box2 } from "../config/world";
import type { Vec2 } from "./collision";

/**
 * Tap-to-go: the way on foot from where the learner stands to a tapped thing,
 * round counters, tables and walls.
 *
 * A breadth-first search over a fine grid of the ground (the same circle and
 * the same boxes as the walking itself), then straightened. It runs once per
 * tap, over the ground around the walk only: a few milliseconds.
 */

/** Grid step, metres. Finer than the narrowest standing spot in the world. */
const STEP = 0.15;
/** Kept clear of everything solid, beyond the body itself. */
const CLEAR = 0.02;
/** How far round the straight line the search may go, metres. */
const MARGIN = 9;

function clearAt(x: number, z: number, r: number, boxes: Box2[], b: Box2): boolean {
  if (x < b.minX + r || x > b.maxX - r || z < b.minZ + r || z > b.maxZ - r) return false;
  for (const c of boxes) {
    const dx = x - Math.min(Math.max(x, c.minX), c.maxX);
    const dz = z - Math.min(Math.max(z, c.minZ), c.maxZ);
    if (dx * dx + dz * dz < r * r) return false;
  }
  return true;
}

export interface PathGoal {
  /** The thing itself. */
  x: number;
  z: number;
  /** Close enough: the walk ends as soon as it is this near. */
  stop: number;
  /** If nothing that near can be stood on: the nearest spot, up to this far. */
  reach: number;
}

/**
 * The corners to walk through, the last one being where to stand; an empty
 * list when already there; null when it cannot be reached on foot.
 * `avoid` are places not to step into on the way (gates lead elsewhere): given
 * a wide berth, or a narrow one where there is no other way.
 */
export function findPath(from: Vec2, goal: PathGoal, radius: number, colliders: Box2[], bounds: Box2, avoid: Box2[] = [], berth = 0.35): Vec2[] | null {
  if (Math.hypot(goal.x - from.x, goal.z - from.z) <= goal.stop) return [];
  const minX = Math.max(bounds.minX, Math.min(from.x, goal.x) - MARGIN);
  const maxX = Math.min(bounds.maxX, Math.max(from.x, goal.x) + MARGIN);
  const minZ = Math.max(bounds.minZ, Math.min(from.z, goal.z) - MARGIN);
  const maxZ = Math.min(bounds.maxZ, Math.max(from.z, goal.z) + MARGIN);
  const near = colliders.filter((c) => c.maxX > minX - 1 && c.minX < maxX + 1 && c.maxZ > minZ - 1 && c.minZ < maxZ + 1);
  const r = radius + CLEAR;
  const inGate = (x: number, z: number) => avoid.some((a) => x > a.minX - berth && x < a.maxX + berth && z > a.minZ - berth && z < a.maxZ + berth);
  const open = (x: number, z: number) => clearAt(x, z, r, near, bounds) && !inGate(x, z);

  // The grid is laid from the learner's own feet, so the first cell is real ground.
  const ox = from.x - Math.floor((from.x - minX) / STEP) * STEP;
  const oz = from.z - Math.floor((from.z - minZ) / STEP) * STEP;
  const nx = Math.floor((maxX - ox) / STEP) + 1;
  const nz = Math.floor((maxZ - oz) / STEP) + 1;
  const px = (k: number) => ox + (k % nx) * STEP;
  const pz = (k: number) => oz + Math.floor(k / nx) * STEP;
  const start = Math.round((from.z - oz) / STEP) * nx + Math.round((from.x - ox) / STEP);

  const cost = new Float32Array(nx * nz).fill(Infinity);
  const prev = new Int32Array(nx * nz).fill(-1);
  /** 0 not looked at, 1 free, 2 solid. */
  const ground = new Uint8Array(nx * nz);
  const free = (k: number) => {
    if (!ground[k]) ground[k] = open(px(k), pz(k)) ? 1 : 2;
    return ground[k] === 1;
  };
  // Rings of equal distance (straight 5, diagonal 7): shortest first without a heap.
  const rings: number[][] = [[start]];
  cost[start] = 0;
  let best = -1;
  let bestD = Infinity;
  search: for (let d = 0; d < rings.length; d++) {
    const ring = rings[d];
    if (!ring) continue;
    for (const k of ring) {
      if (cost[k] !== d) continue;
      const away = Math.hypot(px(k) - goal.x, pz(k) - goal.z);
      if (away < bestD - 1e-6) {
        best = k;
        bestD = away;
        if (away <= goal.stop) break search;
      }
      const i = k % nx;
      const j = Math.floor(k / nx);
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if ((!di && !dj) || i + di < 0 || i + di >= nx || j + dj < 0 || j + dj >= nz) continue;
          const n = k + dj * nx + di;
          const c = d + (di && dj ? 7 : 5);
          if (c >= cost[n] || !free(n)) continue;
          if (di && dj && (!free(k + di) || !free(k + dj * nx))) continue;
          cost[n] = c;
          prev[n] = k;
          (rings[c] ??= []).push(n);
        }
      }
    }
  }
  if (best < 0 || bestD > goal.reach) return avoid.length && berth > 0.1 ? findPath(from, goal, radius, colliders, bounds, avoid, 0.1) : null;

  const cells: Vec2[] = [];
  for (let k = best; k !== start && k >= 0; k = prev[k]) cells.push({ x: px(k), z: pz(k) });
  cells.reverse();

  // Straighten: from each corner, go on to the last cell in plain sight.
  const sees = (a: Vec2, b: Vec2) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.08);
    for (let i = 1; i < n; i++) if (!open(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false;
    return true;
  };
  const out: Vec2[] = [];
  let at: Vec2 = { x: from.x, z: from.z };
  let i = 0;
  while (i < cells.length) {
    let j = cells.length - 1;
    while (j > i && !sees(at, cells[j])) j--;
    at = cells[j];
    out.push(at);
    i = j + 1;
  }
  return out;
}
