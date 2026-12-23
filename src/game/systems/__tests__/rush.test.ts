import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { missed, nextOrder, points, RUSH_ITEMS, same, type RushQueue } from "../../config/rush";
import { shopClip } from "../voice";

describe("market rush", () => {
  it("has a recording of every order", () => {
    for (const item of RUSH_ITEMS) for (const n of [1, 2, 3]) expect(existsSync(join(__dirname, "../../../../public/assets/world/voice", shopClip.request(item, n))), `${item} ${n}`).toBe(true);
  });
  it("never sends the same thing twice running, and brings a missed order back", () => {
    let q: RushQueue = { back: [], last: null };
    const first = nextOrder(q);
    q = missed(first.queue, first.order);
    const seen = [];
    for (let i = 0; i < 8; i++) {
      const n = nextOrder(q);
      if (q.last) expect(same(q.last, n.order)).toBe(false);
      q = n.queue;
      seen.push(n.order);
    }
    expect(seen.slice(0, 4).some((o) => same(o, first.order))).toBe(true);
    expect(seen.filter((o) => same(o, first.order)).length).toBeGreaterThanOrEqual(2);
    expect(q.back).toHaveLength(0);
  });
  it("pays a run of right trays, with a ceiling", () => {
    expect([points(0), points(1), points(9)]).toEqual([10, 12, 20]);
  });
});
