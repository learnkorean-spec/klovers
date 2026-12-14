/** The language a new account came to learn. Asked at sign up, kept in user_metadata.learning_language. */
export const LEARNING_LANGUAGES = [
  { value: "korean", en: "Korean (Klovers)", ar: "الكورية (Klovers)", id: "Bahasa Korea (Klovers)", home: "/dashboard" },
  { value: "arabic", en: "Arabic (maktub)", ar: "العربية (مكتوب)", id: "Bahasa Arab (maktub)", home: "/learn-arabic" },
  { value: "english", en: "English (Voca)", ar: "الإنجليزية (Voca)", id: "Bahasa Inggris (Voca)", home: "/learn-english" },
  { value: "hungarian", en: "Hungarian (Buda)", ar: "المجرية (Buda)", id: "Bahasa Hungaria (Buda)", home: "/hu/listen" },
] as const;

export type LearningLanguage = (typeof LEARNING_LANGUAGES)[number]["value"];

export const homeFor = (value: unknown): string =>
  LEARNING_LANGUAGES.find((l) => l.value === value)?.home ?? "/dashboard";
