type Heading = { en: string; ar: string };
export const WORDS_HEADING: Heading;
export const SOURCES_HEADING: Heading;
export const SOURCE_SLUGS: string[];
export function wordsTable(
  brandKey: string,
  rows: Record<string, [string, string, string][]> | undefined,
  slug: string,
  lang: "en" | "ar",
): { columns: string[]; langs: string[]; rows: string[][] } | null;
export function articleSources(slug: string, lang: "en" | "ar"): { url: string; label: string }[] | null;
