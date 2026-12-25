export interface PageQA {
  q: string;
  a: string;
}
export const PAGE_FAQS: Record<string, [string, string, string, string][]>;
export function pageFaq(path: string, lang: "en" | "ar"): PageQA[] | null;
export function levelFaq(
  course: "english" | "hungarian" | "arabic",
  level: { id: string; track?: string; can: { en: string[]; ar: string[] }; learn: { en: string[]; ar: string[] }; hours?: { en: string; ar: string } },
  lang: "en" | "ar",
): PageQA[];
export const PAGE_FAQ_HEADING: { en: string; ar: string };
