import { describe, expect, it } from "vitest";
import { PLACEMENT_TESTS, levelsPassed, placedIndex } from "@/content/coursePlacement";
import { PRACTICE_THEMES } from "@/content/coursePractice";
import { ARABIC_LEVEL_PAGES, ENGLISH_LEVEL_PAGES } from "@/content/courseLevelPages";
import { ARABIC_LEVELS, ENGLISH_LEVELS } from "@/lib/courseLevels";
import { COURSE_PAGE_PATHS } from "../../../scripts/lib/arabic-page-meta.mjs";

describe("level tests", () => {
  it("has four different options with one gap in every question", () => {
    for (const [name, levels] of Object.entries(PLACEMENT_TESTS)) {
      expect(levels).toHaveLength(name === "english" ? 5 : 4);
      for (const level of levels) {
        expect(level).toHaveLength(4);
        for (const { q, options } of level) {
          expect(q.split("___"), q).toHaveLength(2);
          expect(new Set(options).size, q).toBe(4);
        }
      }
    }
  });
  it("stops at the first level with fewer than three right answers", () => {
    const pass = [true, true, true, false], fail = [true, true, false, false];
    expect(levelsPassed([fail])).toBe(0);
    expect(levelsPassed([pass, fail])).toBe(1);
    expect(levelsPassed([pass, fail, pass])).toBe(1);
    expect(placedIndex(5, 5)).toBe(4);
    expect(placedIndex(1, 4)).toBe(1);
  });
});

describe("practice", () => {
  it("has eight sentences a topic, all different in each language, with enough to put in order", () => {
    for (const t of PRACTICE_THEMES) {
      expect(t.rows).toHaveLength(8);
      for (const col of ["en", "hu", "fusha", "egyptian"] as const) {
        expect(new Set(t.rows.map((r) => r[col])).size, `${t.id} ${col}`).toBe(8);
        expect(t.rows.every((r) => r[col].trim())).toBe(true);
      }
    }
  });
});

describe("level pages", () => {
  it("cover every level of the course and are all published", () => {
    expect(ENGLISH_LEVEL_PAGES.map((l) => [l.key, l.code])).toEqual(ENGLISH_LEVELS.map((l) => [l.key, l.cefr]));
    for (const track of ["fusha", "egyptian"] as const) {
      expect(ARABIC_LEVEL_PAGES.filter((l) => l.track === track).map((l) => [l.key, l.code])).toEqual(ARABIC_LEVELS[track].map((l) => [l.key, l.cefr]));
    }
    for (const l of ENGLISH_LEVEL_PAGES) expect(COURSE_PAGE_PATHS).toContain(`/learn-english/levels/${l.id}`);
    for (const l of ARABIC_LEVEL_PAGES) expect(COURSE_PAGE_PATHS).toContain(`/learn-arabic/levels/${l.id}`);
  });
});
