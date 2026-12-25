import { describe, expect, it } from "vitest";
import { TOPIK_CATEGORIES, TOPIK_WORD_COUNT, romanize, topikWordsMarkdown, withTopikWords } from "./lib/topik-words.mjs";

describe("TOPIK word list", () => {
  const words = TOPIK_CATEGORIES.flatMap((c) => c.words);

  it("keeps the promise in the title and repeats nothing", () => {
    expect(TOPIK_WORD_COUNT).toBeGreaterThanOrEqual(800);
    expect(new Set(words.map((w) => w.ko)).size).toBe(words.length);
    for (const w of words) expect(w.en && w.ar && w.rom, w.ko).toBeTruthy();
  });

  it("romanizes with the common sound changes", () => {
    const cases = { 한국어: "hangugeo", 박물관: "bangmulgwan", 학년: "hangnyeon", 같이: "gachi", 좋다: "jota", 연락: "yeollak", 없다: "eopda", "몇 시": "myeot si" };
    for (const [ko, rom] of Object.entries(cases)) expect(romanize(ko)).toBe(rom);
  });

  it("replaces only the sample tables, and only in its two posts", () => {
    const table = Array.from({ length: 10 }, (_, i) => `### Category ${i}\n\n| 집 | jip | house |`).join("\n\n");
    const body = `Intro\n\n## The 10 categories\n\n${table}\n\n## Frequently Asked Questions\n\n### Q?\nA.`;
    const out = withTopikWords("topik-1-vocabulary-list-800-words", body);
    expect(out).toContain(topikWordsMarkdown("en"));
    expect(out.startsWith("Intro\n")).toBe(true);
    expect(out).toContain("## Frequently Asked Questions\n\n### Q?\nA.");
    expect(withTopikWords("topik-1-vocabulary-list-800-words", out)).toBe(out);
    expect(withTopikWords("korean-food-vocabulary", body)).toBe(body);
  });
});
