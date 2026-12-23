import { describe, expect, it } from "vitest";
import { CHAPTERS } from "../../config/chapters";
import { WORLD_COPY } from "../../config/copy";
import { chatIsMan } from "../../config/chats";
import { GATHER_SPOT, gatheringReady, gatherTurns, GUESTS, mayBegin } from "../../config/gathering";
import { INTERACTABLES } from "../../config/interactions";
import { MEMORY_ORDER } from "../../config/memories";
import { NPCS } from "../../config/npcs";
import { ROOMS } from "../../config/rooms";
import { lookIn } from "../../npc/looks";
import { MALE_SAY } from "../voice";

const all = { clubyHere: true, done: CHAPTERS.flatMap((c) => c.missions), isOpen: () => true };

describe("the gathering", () => {
  it("waits for every chapter, the courtyard's memory, Cluby, and every place open by real level", () => {
    expect(gatheringReady(all)).toBe(true);
    expect(gatheringReady({ ...all, clubyHere: false })).toBe(false);
    expect(gatheringReady({ ...all, done: all.done.slice(1) })).toBe(false);
    expect(mayBegin([])).toBe(false);
    expect(mayBegin(MEMORY_ORDER)).toBe(true);
    expect(gatheringReady({ ...all, isOpen: (r) => r !== "seoul-namsan" })).toBe(false);
  });
  it("each says the line they are known by, and one reply is right", () => {
    for (const lang of ["en", "ar"] as const)
      for (const t of gatherTurns(lang, "adam")) {
        const known = t.voice === "minsu" ? WORLD_COPY[lang].talk.minsu.ko : WORLD_COPY[lang].say[t.voice as keyof (typeof WORLD_COPY)["en"]["say"]].ko;
        expect(t.ko).toBe(known);
        expect(t.replies.filter((r) => r.right)).toHaveLength(1);
        for (const r of t.replies) expect(r.feedback.length).toBeGreaterThan(8);
      }
  });
  it("stands on free ground, clear of the learner", () => {
    const l = ROOMS.courtyard;
    for (const g of GUESTS) {
      expect(l.colliders.some((b) => g.x > b.minX - 0.2 && g.x < b.maxX + 0.2 && g.z > b.minZ - 0.2 && g.z < b.maxZ + 0.2), g.id).toBe(false);
      expect(Math.hypot(g.x - GATHER_SPOT.x, g.z - GATHER_SPOT.z)).toBeGreaterThan(1.8);
    }
  });
});

it("nobody speaks in a voice that is not theirs", () => {
  for (const i of INTERACTABLES) {
    if (!i.npc || (i.kind !== "say" && i.kind !== "chat")) continue;
    const man = i.kind === "say" ? MALE_SAY.has(i.say!) : chatIsMan(i.chat!);
    expect(lookIn(NPCS.find((n) => n.id === i.npc)!, NPCS).female, i.id).toBe(!man);
  }
});
