/**
 * German, Bahasa and Chinese URLs in the browser (26 Dec 2026), on the model
 * of arabicRoutes.ts: a /de, /id or /zh URL always shows its own language, and
 * a reader of that language on a page that has such a URL is taken to it.
 * Other pages keep showing the language on the English URL.
 */
import { LANGUAGE_PAGE_META, PAGE_LANGUAGES, localTwinOf as pageTwinOf, type PageLanguage } from "../../scripts/lib/language-page-meta.mjs";

/**
 * The Chinese Voca articles (/zh/learn-english/articles) are written for Chinese speakers, so only the
 * list pairs with the English one: leaving Chinese on any of its articles goes to the English list.
 */
const VOCA_ARTICLES = "/learn-english/articles";

export const localTwinOf = (path: string, lang: string): string | null =>
  lang === "zh" && path === VOCA_ARTICLES ? `/zh${VOCA_ARTICLES}` : pageTwinOf(path, lang);

const split = (path: string): { lang: PageLanguage; en: string } | null => {
  const lang = PAGE_LANGUAGES.find((l) => path === `/${l}` || path.startsWith(`/${l}/`));
  if (!lang) return null;
  const en = path.slice(lang.length + 1) || "/";
  if (lang === "zh" && (en === VOCA_ARTICLES || en.startsWith(`${VOCA_ARTICLES}/`))) return { lang, en: VOCA_ARTICLES };
  return localTwinOf(en, lang) ? { lang, en } : null;
};

/** "/de/pricing" -> "de"; null when the URL does not fix one of these languages. */
export const languageOfUrl = (path: string): PageLanguage | null => split(path)?.lang ?? null;

/** "/de/pricing" -> "/pricing"; null for any other URL. */
export const englishOfLocal = (path: string): string | null => split(path)?.en ?? null;

export const localMetaFor = (path: string) => {
  const s = split(path);
  return s ? LANGUAGE_PAGE_META[s.lang].find((p) => p.path === s.en) ?? null : null;
};

/** The query string without "lang": a URL with its own language already says it. */
export const withoutLang = (search: string): string => {
  const q = new URLSearchParams(search);
  if (!q.has("lang")) return search;
  q.delete("lang");
  const rest = q.toString();
  return rest ? `?${rest}` : "";
};
