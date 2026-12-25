export type PageLanguage = "de" | "id" | "zh";
export interface LanguagePageMeta { path: string; title: string; description: string }
export const LANGUAGE_PAGE_META: Record<PageLanguage, LanguagePageMeta[]>;
export const PAGE_LANGUAGES: PageLanguage[];
export const hreflangOf: (lang: string) => string;
export const localTwinOf: (path: string, lang: string) => string | null;
export const localAlternatesOf: (enPath: string) => [string, string][];
