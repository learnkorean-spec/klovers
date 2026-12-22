/**
 * Every language sold on the site (Re, 22 Dec 2026). A new language is added
 * here, so it gets the same language and teacher step as the others.
 */
export const COURSE_LANGUAGES = [
  { key: "korean", en: "Korean", ar: "الكورية", enrol: "/enroll-now" },
  { key: "english", en: "English", ar: "الإنجليزية", enrol: "/enroll/english" },
  { key: "arabic", en: "Arabic", ar: "العربية", enrol: "/enroll/arabic" },
  { key: "hungarian", en: "Hungarian", ar: "المجرية", enrol: "/enroll/hungarian" },
] as const;

export type CourseLanguage = (typeof COURSE_LANGUAGES)[number]["key"];
