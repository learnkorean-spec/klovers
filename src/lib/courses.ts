/**
 * Every language sold on the site (Re, 22 Dec 2026). A new language is added
 * here, so it gets the same language and teacher step as the others, and is
 * linked from every other course (Re, 24 Dec 2026: all languages have the same
 * system and link to each other).
 */
export const COURSE_LANGUAGES = [
  { key: "korean", en: "Korean", ar: "الكورية", id: "Korea", brand: "Klovers", enrol: "/enroll-now",
    page: "/courses", trial: "/free-trial", pricing: "/pricing" },
  { key: "english", en: "English", ar: "الإنجليزية", id: "Inggris", brand: "Voca", enrol: "/enroll/english",
    page: "/learn-english", trial: "/learn-english#trial", pricing: "/learn-english#pricing" },
  { key: "arabic", en: "Arabic", ar: "العربية", id: "Arab", brand: "maktub", enrol: "/enroll/arabic",
    page: "/learn-arabic", trial: "/learn-arabic#trial-booking", pricing: "/learn-arabic#pricing" },
  { key: "hungarian", en: "Hungarian", ar: "المجرية", id: "Hungaria", brand: "Buda", enrol: "/enroll/hungarian",
    page: "/learn-hungarian", trial: "/learn-hungarian#trial", pricing: "/learn-hungarian#pricing" },
] as const;

export type CourseLanguage = (typeof COURSE_LANGUAGES)[number]["key"];

/** The course's address in the visitor's site language. */
export const courseHref = (href: string, language: string) => (language === "ar" ? `/ar${href}` : href);
