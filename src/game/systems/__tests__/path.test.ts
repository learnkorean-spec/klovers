import { describe, expect, it } from "vitest";
import { INTERACTABLES, pickInteractable } from "../../config/interactions";
import { findPortal, ROOMS } from "../../config/rooms";
import { PLAYER } from "../../config/world";
import { resolveCollisions } from "../collision";
import { findPath } from "../path";

const goalOf = (it: { x: number; z: number; radius: number }) => ({ x: it.x, z: it.z, stop: Math.min(0.9, it.radius * 0.55), reach: it.radius * 0.95 });

describe("tap-to-go: the way to a tapped thing", () => {
  it("every usable thing can be walked to from an arrival point, and is in reach at the end", () => {
    for (const it of INTERACTABLES) {
      const room = ROOMS[it.room];
      const gate = it.kind === "door" || it.kind === "locked";
      const spawn = Object.values(room.spawns)[0];
      const path = findPath(spawn, goalOf(it), PLAYER.radius, room.colliders, room.bounds, gate ? [] : room.portals.map((p) => p.zone));
      expect(path, it.id).not.toBeNull();
      const end = path!.length ? path![path!.length - 1] : spawn;
      expect(Math.hypot(end.x - it.x, end.z - it.z), it.id).toBeLessThanOrEqual(it.radius);
      // Every corner is ground the learner can stand on, and no gate is crossed on the way.
      for (const c of path!) {
        const p = { x: c.x, z: c.z };
        resolveCollisions(p, PLAYER.radius, room.colliders, room.bounds);
        expect(Math.hypot(p.x - c.x, p.z - c.z), it.id).toBeLessThan(1e-6);
        if (!gate) expect(findPortal(c.x, c.z, room.portals), it.id).toBeUndefined();
      }
    }
  });

  it("goes round a wall instead of into it, and says so when there is no way", () => {
    const bounds = { minX: -5, maxX: 5, minZ: -5, maxZ: 5 };
    const wall = { minX: -3, maxX: 3, minZ: -0.2, maxZ: 0.2 };
    const goal = { x: 0, z: 2, stop: 0.5, reach: 1 };
    const path = findPath({ x: 0, z: -2 }, goal, 0.35, [wall], bounds)!;
    expect(path.length).toBeGreaterThan(1);
    expect(Math.max(...path.map((p) => Math.abs(p.x)))).toBeGreaterThan(3.3);
    expect(findPath({ x: 0, z: -2 }, goal, 0.35, [{ ...wall, minX: -5, maxX: 5 }], bounds)).toBeNull();
    expect(findPath({ x: 0, z: 1.8 }, goal, 0.35, [wall], bounds)).toEqual([]);
  });

  it("what was tapped wins over a nearer neighbour while it is in reach", () => {
    const base = { room: "courtyard" as const, kind: "say" as const, action: "talk" as const, radius: 1.2 };
    const list = [{ ...base, id: "a", x: 0, z: 0 }, { ...base, id: "b", x: 1, z: 0 }];
    expect(pickInteractable("courtyard", 0.1, 0, 0, null, () => true, [], list)?.id).toBe("a");
    expect(pickInteractable("courtyard", 0.1, 0, 0, null, () => true, [], list, "b")?.id).toBe("b");
    expect(pickInteractable("courtyard", -1, 0, 0, null, () => true, [], list, "b")?.id).toBe("a");
  });
});
