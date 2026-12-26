import type { ArticleQA, ArticleQARows } from "./lang-article-faqs.mjs";
export function faqFrom(rows: ArticleQARows, slug: string, lang: "en" | "ar"): ArticleQA[] | null;
export function answerFrom(rows: ArticleQARows, slug: string, lang: "en" | "ar"): string | null;
export const FAQ_HEADING: { en: string; ar: string; zh: string };
export const ANSWER_HEADING: { en: string; ar: string; zh: string };
