/** Helpers for the per-brand files in ./lang-article-qa/. See lang-article-faqs.mjs. */

/** [{ q, a }] in `lang`, or null when the article has no entry. */
export function faqFrom(rows, slug, lang) {
  const list = rows?.[slug]?.faq;
  if (!list?.length) return null;
  return list.map(([qEn, aEn, qAr, aAr]) => (lang === "ar" ? { q: qAr, a: aAr } : { q: qEn, a: aEn }));
}

/** The quick answer in `lang`, or null. */
export function answerFrom(rows, slug, lang) {
  return rows?.[slug]?.answer?.[lang === "ar" ? 1 : 0] ?? null;
}

export const FAQ_HEADING = { en: "Frequently asked questions", ar: "أسئلة شائعة", zh: "常见问题", de: "Häufige Fragen", id: "Pertanyaan umum" };
export const ANSWER_HEADING = { en: "Quick answer", ar: "الإجابة السريعة", zh: "简单回答", de: "Kurz gesagt", id: "Jawaban singkat" };
