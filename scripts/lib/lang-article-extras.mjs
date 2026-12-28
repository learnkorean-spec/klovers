/**
 * Two blocks shown after an article's text, on the page and in the crawler HTML
 * (28 Dec 2026): a words table, and links to the official site when the article
 * tells the reader to check one. English and Arabic editions only.
 */

export const WORDS_HEADING = { en: "Words and phrases from this article", ar: "كلمات وعبارات من المقال" };
export const SOURCES_HEADING = { en: "Official sources", ar: "مصادر رسمية" };

const WORDS_COLUMNS = {
  buda: { en: ["Hungarian", "English"], ar: ["المجرية", "العربية"] },
  maktub: { en: ["Arabic", "Pronunciation", "English"] },
};
/** Language code of each column's cells, so screen readers and fonts get it right. */
const WORDS_LANGS = { buda: { en: ["hu", "en"], ar: ["hu", "ar"] }, maktub: { en: ["ar", "ar-Latn", "en"] } };

/** { columns, langs, rows } for the table, or null. `rows` is the brand's file in ./lang-article-words/. */
export function wordsTable(brandKey, rows, slug, lang) {
  const columns = WORDS_COLUMNS[brandKey]?.[lang];
  const list = rows?.[slug];
  if (!columns || !list?.length) return null;
  const pick = brandKey === "buda" ? (r) => [r[0], lang === "ar" ? r[2] : r[1]] : (r) => r;
  return { columns, langs: WORDS_LANGS[brandKey][lang], rows: list.map(pick) };
}

const S = {
  ielts: ["https://takeielts.britishcouncil.org/take-ielts/test-format", "British Council: IELTS test format", "المجلس الثقافي البريطاني: شكل اختبار IELTS"],
  toefl: ["https://www.ets.org/toefl/test-takers/ibt/about/content", "ETS: TOEFL iBT content and structure", "مؤسسة ETS: محتوى اختبار TOEFL iBT وأقسامه"],
  pte: ["https://www.pearsonpte.com/pte-academic/test-format.html", "Pearson: PTE Academic test format", "بيرسون: شكل اختبار PTE Academic"],
  det: ["https://englishtest.duolingo.com/", "Duolingo English Test: official site", "الموقع الرسمي لاختبار Duolingo English Test"],
  cefr: ["https://www.coe.int/en/web/common-european-framework-reference-languages/level-descriptions", "Council of Europe: the CEFR levels", "مجلس أوروبا: مستويات الإطار الأوروبي CEFR"],
  sh: ["https://stipendiumhungaricum.hu/apply/", "Stipendium Hungaricum: how to apply", "الموقع الرسمي لمنحة Stipendium Hungaricum: طريقة التقديم"],
  oif: ["https://oif.gov.hu/students", "National Directorate-General for Aliens Policing: students", "الهيئة المجرية المسؤولة عن إقامة الأجانب: صفحة الطلاب"],
  bkk: ["https://bkk.hu/en/tickets-and-passes/prices/", "BKK: ticket and pass types and prices", "شركة النقل BKK: أنواع التذاكر والاشتراكات وأسعارها"],
  ecl: ["https://eclexam.eu/recognition-in-hungary/", "ECL: recognition of the exam in Hungary", "امتحان ECL: الاعتراف به في المجر"],
  origo: ["https://www.onyc.hu/", "ELTE Origó Language Centre (in Hungarian)", "مركز ELTE Origó للغات (بالمجرية)"],
  unesco: ["https://ich.unesco.org/en/RL/arabic-calligraphy-knowledge-skills-and-practices-01718", "UNESCO: Arabic calligraphy", "اليونسكو: الخط العربي"],
};

const SOURCES = {
  "ielts-or-toefl": ["ielts", "toefl"],
  "ielts-speaking-tips": ["ielts"],
  "ielts-writing-task-2": ["ielts"],
  "ielts-writing-task-1-guide": ["ielts"],
  "toefl-ibt-preparation-plan": ["toefl"],
  "pte-academic-guide": ["pte"],
  "duolingo-english-test-guide": ["det"],
  "cefr-levels-explained": ["cefr"],
  "how-long-to-learn-english": ["cefr"],
  "hungarian-for-stipendium-hungaricum": ["sh"],
  "stipendium-hungaricum-first-semester-routine-and-words": ["sh", "oif"],
  "first-week-in-hungary-arab-student": ["oif"],
  "hungarian-at-government-offices": ["oif"],
  "official-hungarian-language-exams": ["ecl", "origo", "cefr"],
  "hungarian-oral-exam-preparation-speaking-tasks": ["ecl", "origo"],
  "budapest-transport-shopping-words": ["bkk"],
  "budapest-bkk-tickets-metro-announcements": ["bkk"],
  "arabic-calligraphy-styles": ["unesco"],
  "arabic-proficiency-tests-and-levels": ["cefr"],
};
export const SOURCE_SLUGS = Object.keys(SOURCES);

/** [{ url, label }] of official pages for the article, or null. */
export function articleSources(slug, lang) {
  return SOURCES[slug]?.map((k) => ({ url: S[k][0], label: S[k][lang === "ar" ? 2 : 1] })) ?? null;
}
