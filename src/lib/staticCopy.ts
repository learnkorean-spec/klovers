/**
 * The page's own text, as it stood in the HTML before the app started.
 *
 * Every article ships with its full text inside #root (scripts/prerender-meta).
 * Mounting the app wipes it, and the article is then read again from the
 * database. When that second read does not come through, the reader was shown
 * "Couldn't load this article" over a text that had already arrived, and Google,
 * whose renderer often skips such requests, filed real articles as "Soft 404"
 * (2 pages in early December 2026, 5 on 28 Dec). So the text is kept here and
 * shown while the app loads and whenever the second read fails.
 *
 * Only for the address the visitor landed on; later pages load as before.
 */
export type StaticCopy = { path: string; html: string; lang: string; dir: string };

let copy: StaticCopy | null = null;
const clean = (p: string) => p.replace(/\/+$/, "") || "/";

/** Call once, before the app mounts. */
export function keepStaticCopy(): void {
  const el = document.querySelector<HTMLElement>('#root > #article-prerendered, #root > #lang-article-prerendered');
  // Shorter than this is a stub, not an article.
  if (!el || (el.textContent ?? "").trim().length < 600) return;
  copy = { path: clean(window.location.pathname), html: el.innerHTML.replace(/<(\/?)main\b/g, "<$1div"), lang: el.lang || "en", dir: el.dir || "ltr" };
}

export const staticCopyFor = (pathname: string): StaticCopy | null => (copy && copy.path === clean(pathname) ? copy : null);
