export interface TopikWord { ko: string; en: string; ar: string; rom: string }
export interface TopikCategory { en: string; ar: string; words: TopikWord[] }
export const TOPIK_CATEGORIES: TopikCategory[];
export const TOPIK_WORD_COUNT: number;
export function romanize(text: string): string;
export function hasTopikWords(slug: string | null | undefined): boolean;
export function topikWordsMarkdown(lang: string): string;
export function withTopikWords(slug: string, content: string): string;
