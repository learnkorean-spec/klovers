/** The questions under the main pages and level pages: complete, dash-free, in the right language. */
import { describe, it, expect } from "vitest";
import { PAGE_FAQS, pageFaq, levelFaq } from "./lib/page-faqs.mjs";
import { HU_LEVELS } from "../src/content/hungarianLevels.ts";
import { COURSE_LEVEL_SETS } from "../src/content/courseLevelPages.ts";

const check = (items, lang, where) => {
  expect(items.length, where).toBeGreaterThanOrEqual(3);
  expect(new Set(items.map((i) => i.q)).size, where).toBe(items.length);
  for (const { q, a } of items) {
    expect(q + a, where).not.toMatch(/[–—]|undefined/);
    expect(q, where).toMatch(lang === "ar" ? /؟$/ : /\?$/);
    expect(a, where).toMatch(/\.$/);
    if (lang === "ar") expect(q, where).toMatch(/[\u0600-\u06FF]/);
    else expect(q + a, where).not.toMatch(/[\u0600-\u06FF]/);
  }
};

describe("page FAQs", () => {
  it("are complete in both languages", () => {
    for (const path of Object.keys(PAGE_FAQS)) for (const lang of ["en", "ar"]) check(pageFaq(path, lang), lang, `${path} ${lang}`);
    expect(pageFaq("/no-such-page", "en")).toBeNull();
  });

  it("give every level page its own answers", () => {
    const rows = [
      ...HU_LEVELS.map((l) => ["hungarian", l]),
      ...["english", "arabic"].flatMap((c) => COURSE_LEVEL_SETS[c].pages.map((l) => [c, l])),
    ];
    for (const lang of ["en", "ar"]) {
      const first = new Set();
      for (const [course, l] of rows) {
        const items = levelFaq(course, l, lang);
        check(items, lang, `${course} ${l.id} ${lang}`);
        first.add(items[0].q + items[0].a);
      }
      expect(first.size).toBe(rows.length);
    }
  });
});
