/**
 * Chinese URLs (26 Dec 2026). Only the Voca articles live under /zh; everything else is shown in
 * Chinese at the plain URL. A /zh URL always displays Chinese, like /ar always displays Arabic.
 */
const INDEX = "/learn-english/articles";

export const isChineseUrl = (path: string): boolean => path === "/zh" || path.startsWith("/zh/");

/** Where a reader goes when leaving Chinese on a /zh URL: the article list, since slugs do not pair. */
export const leaveChineseUrl = (path: string, to: string): string | null =>
  isChineseUrl(path) ? (to === "ar" ? `/ar${INDEX}` : INDEX) : null;

/** The Chinese list for the English article list; null anywhere else. */
export const chineseTwinOf = (path: string): string | null =>
  path === INDEX || path === `/ar${INDEX}` ? `/zh${INDEX}` : null;
