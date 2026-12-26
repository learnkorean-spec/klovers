import { describe, expect, it } from "vitest";
import de from "@/i18n/de.json";
import zh from "@/i18n/zh.json";
import { COURSE_LEVEL_SETS, PLACEMENT_META, PRACTICE_META, courseLevelMeta } from "@/content/courseLevelPages";
import { HU_LEVELS, huLevelMeta } from "@/content/hungarianLevels";
import { PRACTICE_THEMES } from "@/content/coursePractice";
import { levelFaq } from "../../../scripts/lib/page-faqs.mjs";

/** Voca, maktub and Buda read in Arabic, English, German and Chinese (Re, 26 Dec 2026). */
const texts: string[] = [];
const add = (v: unknown): void => {
  if (typeof v === "string") texts.push(v);
  else if (Array.isArray(v)) v.forEach(add);
  else if (v && typeof v === "object") Object.values(v).forEach(add);
};
const level = (course: "english" | "arabic" | "hungarian", l: any) => {
  add([l.name.en, l.summary.en, l.hours?.en, l.can.en, l.learn.en, l.example.en]);
  add(course === "hungarian" ? huLevelMeta(l, "en") : courseLevelMeta(course, l, "en"));
  add(levelFaq(course, l, "en"));
};
COURSE_LEVEL_SETS.english.pages.forEach((l) => level("english", l));
COURSE_LEVEL_SETS.arabic.pages.forEach((l) => level("arabic", l));
HU_LEVELS.forEach((l) => level("hungarian", l));
for (const c of ["english", "arabic", "hungarian"] as const) add([PLACEMENT_META[c].en, PRACTICE_META[c].en]);
add(PRACTICE_THEMES.map((t) => t.en));

describe("language sites in German and Chinese", () => {
  it.each([["de", de], ["zh", zh]] as const)("%s has every level, level test and practice text", (_name, table) => {
    expect([...new Set(texts)].filter((t) => !(t in (table as Record<string, string>)))).toEqual([]);
  });
});
