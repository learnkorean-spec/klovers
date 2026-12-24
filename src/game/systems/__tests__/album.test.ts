import { describe, expect, it } from "vitest";
import { albumCount, albumWords, listenRound } from "../../config/album";

describe("word album", () => {
  const words = albumWords("ar");

  it("holds each word once, with a meaning, in both languages", () => {
    expect(new Set(words.map((w) => w.ko)).size).toBe(words.length);
    for (const w of [...words, ...albumWords("en")]) expect(w.meaning && w.roman && w.room).toBeTruthy();
    expect(albumWords("en").map((w) => w.ko)).toEqual(words.map((w) => w.ko));
  });

  it("counts only words the album holds", () => {
    expect(albumCount(["물", "밥", "없는말"], words)).toBe(2);
  });

  it("asks only about met words and never the same one twice running", () => {
    expect(listenRound(words.slice(0, 2), null)).toBeNull();
    const met = words.slice(0, 4);
    let last: string | null = null;
    for (let i = 0; i < 40; i++) {
      const r = listenRound(met, last)!;
      expect(r.answer.ko).not.toBe(last);
      expect(new Set(r.choices.map((c) => c.ko)).size).toBe(3);
      expect(r.choices).toContain(r.answer);
      for (const c of r.choices) expect(met).toContain(c);
      last = r.answer.ko;
    }
  });

  it("asks a missed word first", () => {
    const met = words.slice(0, 6);
    for (let i = 0; i < 20; i++) expect(listenRound(met, null, [met[4].ko])!.answer.ko).toBe(met[4].ko);
  });
});
