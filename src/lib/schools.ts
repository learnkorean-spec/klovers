import koreanPhoto from "@/assets/languages/korean.webp";
import englishPhoto from "@/assets/languages/english.webp";
import arabicPhoto from "@/assets/languages/arabic.webp";
import hungarianPhoto from "@/assets/languages/hungarian.webp";

/** The four courses as shown on the language cards (homepage and first sign-in). */
type Copy = { lang: string; note: string };
export type School = {
  key: "korean" | "english" | "arabic" | "hungarian";
  photo: string;
  /** Part of the photo to keep in the narrow phone crop. */
  focus: string;
  script: string;
  scriptLang: string;
  brand: string;
  en: Copy;
  ar: Copy;
  id: Copy;
  href: string;
  trial: string;
};

export const SCHOOLS: School[] = [
  {
    key: "korean",
    photo: koreanPhoto,
    focus: "34% 50%",
    script: "한국어",
    scriptLang: "ko",
    brand: "Klovers",
    en: { lang: "Korean", note: "From the Hangul alphabet to Level 6" },
    ar: { lang: "الكورية", note: "من حروف الهانغول إلى المستوى السادس" },
    id: { lang: "Korea", note: "Dari huruf Hangul hingga Level 6" },
    href: "/courses",
    trial: "/free-trial",
  },
  {
    key: "english",
    photo: englishPhoto,
    focus: "72% 50%",
    script: "English",
    scriptLang: "en",
    brand: "Voca",
    en: { lang: "English", note: "Grammar and speaking, starting from A1" },
    ar: { lang: "الإنجليزية", note: "قواعد ومحادثة، بداية من مستوى A1" },
    id: { lang: "Inggris", note: "Tata bahasa dan percakapan, mulai dari A1" },
    href: "/learn-english",
    trial: "/learn-english#trial",
  },
  {
    key: "arabic",
    photo: arabicPhoto,
    focus: "38% 50%",
    script: "العربية",
    scriptLang: "ar",
    brand: "maktub",
    en: { lang: "Arabic", note: "Fusha or Egyptian, for non-native speakers" },
    ar: { lang: "العربية", note: "الفصحى أو المصرية، لغير الناطقين بها" },
    id: { lang: "Arab", note: "Fusha atau dialek Mesir, untuk penutur bukan asli" },
    href: "/learn-arabic",
    trial: "/learn-arabic#trial-booking",
  },
  {
    key: "hungarian",
    photo: hungarianPhoto,
    focus: "50% 50%",
    script: "Magyar",
    scriptLang: "hu",
    brand: "Buda",
    en: { lang: "Hungarian", note: "From zero, starting with your first word" },
    ar: { lang: "المجرية", note: "من الصفر، بداية من الكلمة الأولى" },
    id: { lang: "Hungaria", note: "Dari nol, mulai dari kata pertama" },
    href: "/learn-hungarian",
    trial: "/learn-hungarian#trial",
  },
];
