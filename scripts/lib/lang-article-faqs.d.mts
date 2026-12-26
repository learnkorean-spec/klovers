export type ArticleQARows = Record<string, { answer: string[]; faq: string[][] }>;
export interface ArticleQA {
  q: string;
  a: string;
}
type BrandKey = "voca" | "buda" | "maktub";
export function langArticleFaq(brandKey: BrandKey, slug: string, lang: "en" | "ar"): ArticleQA[] | null;
export function langArticleAnswer(brandKey: BrandKey, slug: string, lang: "en" | "ar"): string | null;
export const LANG_ARTICLE_FAQ_SLUGS: Record<BrandKey, string[]>;
export const FAQ_HEADING: { en: string; ar: string; zh: string };
export const ANSWER_HEADING: { en: string; ar: string; zh: string };
