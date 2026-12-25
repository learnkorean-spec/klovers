/**
 * Everything a teacher can apply with beyond the languages Klovers sells
 * today: any other language, any field, or a subject typed by hand (Re, 24 Dec
 * 2026: "must have all languages, or fields").
 *
 * Saved as "other:<English name>", so the admin always reads English whatever
 * language the applicant used. A subject not listed here is saved as typed.
 */
import { COURSE_LANGUAGES } from "@/lib/courses";

export const OTHER = "other:";
export const isOther = (key: string) => key.startsWith(OTHER);

const LANGUAGE_CODES = (
  "af sq am hy az eu be bn bs bg my ca zh hr cs da nl et fil fi fr gl ka de el gu ht ha he hi is ig id ga it ja jv kn kk km rw ku ky lo la lv lt lb mk mg ms ml mt mi mr mn ne no ps fa pl pt pa ro ru sm gd sr si sk sl so es sw sv tg ta tt te th bo ti tr tk uk ur ug uz vi cy xh yo zu"
).split(" ");

type Locale = "en" | "ar" | "id" | "de" | "zh";
const FIELDS: Record<Locale, string>[] = [
  { en: "Mathematics", ar: "الرياضيات", id: "Matematika", de: "Mathematik", zh: "数学" },
  { en: "Physics", ar: "الفيزياء", id: "Fisika", de: "Physik", zh: "物理" },
  { en: "Chemistry", ar: "الكيمياء", id: "Kimia", de: "Chemie", zh: "化学" },
  { en: "Biology", ar: "الأحياء", id: "Biologi", de: "Biologie", zh: "生物" },
  { en: "Science", ar: "العلوم", id: "Sains", de: "Naturwissenschaften", zh: "科学" },
  { en: "Programming", ar: "البرمجة", id: "Pemrograman", de: "Programmieren", zh: "编程" },
  { en: "Data analysis", ar: "تحليل البيانات", id: "Analisis data", de: "Datenanalyse", zh: "数据分析" },
  { en: "Graphic design", ar: "التصميم الجرافيكي", id: "Desain grafis", de: "Grafikdesign", zh: "平面设计" },
  { en: "Video editing", ar: "مونتاج الفيديو", id: "Penyuntingan video", de: "Videobearbeitung", zh: "视频剪辑" },
  { en: "Photography", ar: "التصوير", id: "Fotografi", de: "Fotografie", zh: "摄影" },
  { en: "Drawing and art", ar: "الرسم والفنون", id: "Menggambar dan seni", de: "Zeichnen und Kunst", zh: "绘画与艺术" },
  { en: "Calligraphy", ar: "الخط", id: "Kaligrafi", de: "Kalligrafie", zh: "书法" },
  { en: "Music", ar: "الموسيقى", id: "Musik", de: "Musik", zh: "音乐" },
  { en: "Quran and Tajweed", ar: "القرآن والتجويد", id: "Al-Quran dan tajwid", de: "Koran und Tadschwid", zh: "古兰经与诵读规则" },
  { en: "Business", ar: "إدارة الأعمال", id: "Bisnis", de: "Wirtschaft", zh: "商科" },
  { en: "Marketing", ar: "التسويق", id: "Pemasaran", de: "Marketing", zh: "市场营销" },
  { en: "Accounting", ar: "المحاسبة", id: "Akuntansi", de: "Buchhaltung", zh: "会计" },
  { en: "History", ar: "التاريخ", id: "Sejarah", de: "Geschichte", zh: "历史" },
  { en: "Geography", ar: "الجغرافيا", id: "Geografi", de: "Geografie", zh: "地理" },
  { en: "Translation", ar: "الترجمة", id: "Penerjemahan", de: "Übersetzen", zh: "翻译" },
  { en: "Exam preparation", ar: "التحضير للاختبارات", id: "Persiapan ujian", de: "Prüfungsvorbereitung", zh: "考试辅导" },
  { en: "Chess", ar: "الشطرنج", id: "Catur", de: "Schach", zh: "国际象棋" },
  { en: "Cooking", ar: "الطبخ", id: "Memasak", de: "Kochen", zh: "烹饪" },
  { en: "Sign language", ar: "لغة الإشارة", id: "Bahasa isyarat", de: "Gebärdensprache", zh: "手语" },
];

const toLocale = (language: string): Locale => (["ar", "id", "de", "zh"].includes(language) ? (language as Locale) : "en");
const norm = (s: string) => s.trim().replace(/\s+/g, " ").toLocaleLowerCase();

const cache = new Map<Locale, { en: string; label: string }[]>();
/** Suggestions in the visitor's language, sorted by name: languages, then fields. */
export function subjectSuggestions(language: string): { en: string; label: string }[] {
  const loc = toLocale(language);
  const hit = cache.get(loc);
  if (hit) return hit;
  let languages: { en: string; label: string }[] = [];
  try {
    const en = new Intl.DisplayNames(["en"], { type: "language" });
    const own = new Intl.DisplayNames([loc], { type: "language" });
    languages = LANGUAGE_CODES.map((c) => ({ en: en.of(c) ?? c, label: own.of(c) ?? en.of(c) ?? c }))
      .sort((a, b) => a.label.localeCompare(b.label, loc));
  } catch { /* very old browser: typing still works */ }
  const out = [...languages, ...FIELDS.map((f) => ({ en: f.en, label: f[loc] }))];
  cache.set(loc, out);
  return out;
}

/** What someone typed -> a course language key, or "other:<English name>". Null when there is nothing usable. */
export function subjectKey(typed: string, language: string): string | null {
  const text = typed.replace(/[<>:\p{Cc}]/gu, " ").trim().replace(/\s+/g, " ").slice(0, 60);
  if (text.length < 2) return null;
  const n = norm(text);
  const course = COURSE_LANGUAGES.find((c) => [c.key, c.en, c.ar].some((x) => norm(x) === n));
  if (course) return course.key;
  for (const loc of [toLocale(language), "en"]) {
    const known = subjectSuggestions(loc).find((s) => norm(s.label) === n || norm(s.en) === n);
    if (known) return OTHER + known.en;
  }
  return OTHER + text;
}

/** "other:French" -> "French", "الفرنسية", ... */
export function subjectName(key: string, language = "en"): string {
  const en = key.slice(OTHER.length);
  return subjectSuggestions(language).find((s) => s.en === en)?.label ?? en;
}
