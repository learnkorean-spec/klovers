export interface ArticleQA {
  q: string;
  a: string;
}
export function langArticleFaq(brandKey: "voca" | "buda" | "maktub", slug: string, lang: "en" | "ar"): ArticleQA[] | null;
export const LANG_ARTICLE_FAQ_SLUGS: Record<"voca" | "buda" | "maktub", string[]>;
export const FAQ_HEADING: { en: string; ar: string };
