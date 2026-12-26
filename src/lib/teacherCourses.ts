/**
 * What a Klovers teacher can teach, in every language (Re, 23 Dec 2026).
 *
 * One key per course level. Korean keeps its bare keys (hangul, l1 to l6)
 * because saved applications already use them; the other languages are
 * prefixed: "english:level_1", "arabic:fusha:level_1", "hungarian:a1".
 * A language added to COURSE_LANGUAGES shows up here with one "all levels"
 * option until its levels are listed. Anything else a teacher offers is one
 * "other:<name>" key with no levels (src/lib/teacherSubjects.ts).
 */
import { de } from "@/i18n/deRuntime";
import { LEVELS } from "@/constants/levels";
import { ARABIC_LEVELS, ARABIC_TRACKS, ENGLISH_LEVELS } from "@/lib/courseLevels";
import { COURSE_LANGUAGES, type CourseLanguage } from "@/lib/courses";
import { isOther, subjectName } from "@/lib/teacherSubjects";

export interface TeachableLevel {
  key: string;
  language: CourseLanguage;
  en: string;
  ar: string;
}

const short = (name: string) => name.split(" · ")[0];

const LISTED: TeachableLevel[] = [
  ...LEVELS.map((l) => ({ key: l.key, language: "korean" as const, en: l.shortLabel, ar: l.shortLabel_ar })),
  ...ENGLISH_LEVELS.map((l) => ({
    key: `english:${l.key}`, language: "english" as const,
    en: `${short(l.name.en)} (${l.cefr})`, ar: `${short(l.name.ar)} (${l.cefr})`,
  })),
  ...ARABIC_TRACKS.flatMap((t) =>
    ARABIC_LEVELS[t.key].map((l) => ({
      key: `arabic:${t.key}:${l.key}`, language: "arabic" as const,
      en: `${t.key === "fusha" ? "Fusha" : "Egyptian"} ${short(l.name.en).replace("Level ", "")}`,
      ar: `${t.key === "fusha" ? "الفصحى" : "المصرية"} ${short(l.name.ar).replace("المستوى ", "")}`,
    })),
  ),
  { key: "hungarian:a1", language: "hungarian", en: "Beginner (A1)", ar: "مبتدئ (A1)" },
];

export const TEACHABLE_LEVELS: TeachableLevel[] = COURSE_LANGUAGES.flatMap((c) => {
  const own = LISTED.filter((l) => l.language === c.key);
  return own.length ? own : [{ key: `${c.key}:all`, language: c.key, en: "All levels", ar: "كل المستويات" }];
});

const BY_KEY = new Map(TEACHABLE_LEVELS.map((l, i) => [l.key, { ...l, order: i }]));

export const levelsOfLanguage = (language: string) => TEACHABLE_LEVELS.filter((l) => l.language === language);
export const languageOfLevel = (key: string): string => BY_KEY.get(key)?.language ?? (isOther(key) ? key : "korean");

export const languageName = (key: string, ar = false): string => {
  const c = COURSE_LANGUAGES.find((x) => x.key === key);
  return c ? (ar ? c.ar : de(c.en)) : key;
};

/** "Korean · Level 1". Unknown keys come back as they are. */
export const teachableLabel = (key: string, ar = false): string => {
  if (isOther(key)) return subjectName(key, ar ? "ar" : "en");
  const l = BY_KEY.get(key);
  return l ? `${languageName(l.language, ar)} · ${ar ? l.ar : de(l.en)}` : key;
};

export const sortLevels = (keys: string[]): string[] =>
  [...keys].sort((a, b) => (BY_KEY.get(a)?.order ?? 999) - (BY_KEY.get(b)?.order ?? 999));

export const languagesOfLevels = (keys: string[]): string[] => [...new Set(sortLevels(keys).map(languageOfLevel))];

/**
 * Two paths to the first class. A new teacher also watches a live class;
 * someone who already teaches goes straight to the practice class.
 */
export type TeacherTrack = "new" | "experienced";
export type ExperienceKey = "starting" | "one_to_three" | "over_three";
export const trackFor = (experience: string | null | undefined): TeacherTrack =>
  experience === "one_to_three" || experience === "over_three" ? "experienced" : "new";

export const EXPERIENCE_LABEL: Record<string, string> = {
  starting: "New to teaching",
  one_to_three: "Taught for 1 to 3 years",
  over_three: "Taught for more than 3 years",
};

/** Weekly free times, as day -> parts of the day, in the teacher's own time zone. */
export const DAYS = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"] as const;
export const PARTS = ["morning", "afternoon", "evening"] as const;
export type Day = (typeof DAYS)[number];
export type Part = (typeof PARTS)[number];
export type Availability = Partial<Record<Day, Part[]>>;

export const countSlots = (a: Availability | null | undefined): number =>
  Object.values(a ?? {}).reduce((n, parts) => n + (parts?.length ?? 0), 0);

export const toggleSlot = (a: Availability, day: Day, part: Part): Availability => {
  const now = a[day] ?? [];
  const next = now.includes(part) ? now.filter((p) => p !== part) : PARTS.filter((p) => p === part || now.includes(p));
  const { [day]: _drop, ...rest } = a;
  return next.length ? { ...rest, [day]: next } : rest;
};
