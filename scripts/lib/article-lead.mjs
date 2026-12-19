/**
 * One-sentence-ish teaser for an article card: the first paragraph, cut at a
 * word boundary. Used on the Arabic Buda hub so the page has text of its own
 * (Google folded it into the English hub as a duplicate on 14 Dec 2026).
 * Shared by the prerender and the React page so both print the same words.
 */
export function articleLead(article, max = 170) {
  const first = (article.sections || []).flatMap((s) => s.paragraphs || [])[0] || "";
  const text = first.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const at = cut.lastIndexOf(" ");
  return `${cut.slice(0, at > 60 ? at : max).replace(/[،,.:;\s]+$/, "")}…`;
}
