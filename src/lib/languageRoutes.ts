/**
 * German, Bahasa and Chinese URLs in the browser (26 Dec 2026), on the model
 * of arabicRoutes.ts: a /de, /id or /zh URL always shows its own language, and
 * a reader of that language on a page that has such a URL is taken to it.
 * Other pages keep showing the language on the English URL.
 */
import { LANGUAGE_PAGE_META, PAGE_LANGUAGES, localTwinOf as pageTwinOf, type PageLanguage } from "../../scripts/lib/language-page-meta.mjs";

/**
 * The Chinese, German and Indonesian article libraries (/zh/learn-english/articles and so on) are written for those readers, so
 * only the list pairs with the English one: leaving the language on any article goes to the English list.
 */
const LOCAL_LISTS: Record<string, string[]> = {
  zh: ["/learn-english/articles", "/learn-arabic/articles", "/learn-hungarian/articles"],
  de: ["/learn-english/articles", "/learn-arabic/articles", "/learn-hungarian/articles"],
  id: ["/learn-english/articles", "/learn-arabic/articles", "/learn-hungarian/articles"],
};

export const localTwinOf = (path: string, lang: string): string | null =>
  LOCAL_LISTS[lang]?.includes(path) ? `/${lang}${path}` : pageTwinOf(path, lang);

const split = (path: string): { lang: PageLanguage; en: string } | null => {
  const lang = PAGE_LANGUAGES.find((l) => path === `/${l}` || path.startsWith(`/${l}/`));
  if (!lang) return null;
  const en = path.slice(lang.length + 1) || "/";
  const list = LOCAL_LISTS[lang]?.find((l) => en === l || en.startsWith(`${l}/`));
  if (list) return { lang, en: list };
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
