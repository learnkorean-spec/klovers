import { useEffect } from "react";
import { arabicMetaFor, arabicTwinOf, englishTwinOf } from "@/lib/arabicRoutes";
import { englishOfLocal, localMetaFor } from "@/lib/languageRoutes";
import { localAlternatesOf } from "../../scripts/lib/language-page-meta.mjs";

interface SEOProps {
  title: string;
  description?: string;
  canonical?: string;
  ogImage?: string;
  type?: "website" | "article";
  noindex?: boolean;
  /**
   * Pass an Arabic-language URL when this page has an Arabic equivalent.
   * Emits hreflang="ar" + hreflang="x-default" link tags for Google.
   * If omitted, no hreflang tags are emitted (correct for pages with no AR pair).
   *
   * Prefer `alternates`: this older option always names the CURRENT page as
   * the English one, which is wrong when the current page is the Arabic side.
   */
  hreflangAr?: string;
  /**
   * The full translation pair, as absolute URLs. Emits the same en / ar /
   * x-default cluster on both pages, which is what Google requires: every
   * member names every member, itself included. Added 24 Sep 2026 for the
   * homepage pair "/" and "/ar".
   */
  alternates?: { en: string; ar: string };
}

const BASE_URL = "https://kloversegy.com";
const SITE_NAME = "Klovers | Learn Korean Online";
// Photo by Ethan Brooke on Unsplash (https://unsplash.com/photos/OS3ZwZI8uMs),
// used under the Unsplash License. A skyline reads better than a square logo
// in link previews (WhatsApp, Telegram, Facebook), which is where most of
// this site's traffic gets its first look at it.
const DEFAULT_IMAGE = `${BASE_URL}/og-seoul-skyline.jpg`;
const DEFAULT_DESC =
  "Learn Korean online with Klovers. Live classes with a real teacher, games and a free placement test.";

/**
 * The same rule scripts/prerender-meta.mjs applies to the raw HTML: append the
 * brand only when the title does not already name it. Before 23 Sep 2026 this
 * always appended, so a title that led with the brand (the homepage's) read
 * one way in the raw HTML and another in the browser.
 */
export const withBrand = (title: string): string => {
  if (title.includes("Klovers") || title.includes("كلوفرز")) return title;
  // Arabic titles carry the Arabic name, so the tab reads in one language.
  const full = /\p{Script=Arabic}/u.test(title) ? `${title} | كلوفرز` : `${title} | Klovers`;
  // Same 65-character limit as brandTitle in scripts/prerender-meta.mjs, so the
  // browser title matches the one crawlers read.
  return [...full].length > 65 ? title : full;
};

export const useSEO = ({
  title,
  description = DEFAULT_DESC,
  canonical,
  ogImage = DEFAULT_IMAGE,
  type = "website",
  noindex = false,
  hreflangAr,
  alternates,
}: SEOProps) => {
  // Paired pages (GEO-03, 27 Sep 2026). The six pages with an Arabic twin keep
  // passing their English title and canonical; on the Arabic URL this swaps in
  // the Arabic title, description and canonical, and on both URLs it emits the
  // en / ar / x-default pair - the same tags the prerendered HTML carries. The
  // homepage pair ("/" and "/ar") is left to Index, which passes its own.
  // The path is read on every render and is an effect dependency, because
  // "/pricing" and "/ar/pricing" render the same component without remounting.
  const path = typeof window !== "undefined" ? window.location.pathname : "/";
  const isHomePair = path === "/" || path === "/ar";
  const enTwin = isHomePair ? null : englishTwinOf(path);
  const arTwin = isHomePair ? null : arabicTwinOf(path);
  const arMeta = enTwin ? arabicMetaFor(path) : null;
  if (arMeta) {
    title = arMeta.title;
    description = arMeta.description;
    canonical = `${BASE_URL}${path}`;
  }
  if (!alternates && enTwin) alternates = { en: `${BASE_URL}${enTwin}`, ar: `${BASE_URL}${path}` };
  if (!alternates && arTwin) alternates = { en: `${BASE_URL}${path}`, ar: `${BASE_URL}${arTwin}` };

  // German, Bahasa and Chinese URLs (26 Dec 2026): the same title, description
  // and canonical as the prerendered page, and every member of the cluster.
  const localMeta = localMetaFor(path);
  const enPath = englishOfLocal(path) ?? englishTwinOf(path) ?? path;
  if (localMeta) {
    title = localMeta.title;
    description = localMeta.description;
    canonical = `${BASE_URL}${path}`;
    alternates = { en: `${BASE_URL}${enPath}`, ar: `${BASE_URL}${arabicTwinOf(enPath)}` };
  }

  const altEn = alternates?.en;
  const altAr = alternates?.ar;

  useEffect(() => {
    const fullTitle = withBrand(title);

    // Title
    document.title = fullTitle;

    const setMeta = (selector: string, attr: string, value: string) => {
      let el = document.querySelector(selector) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta") as HTMLMetaElement;
        const match = selector.match(/\[([^\]="]+)="([^"]+)"\]/);
        if (match) el.setAttribute(match[1], match[2]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    // Robots (noindex for private pages)
    const robotsMeta = document.querySelector('meta[name="robots"]');
    if (robotsMeta) robotsMeta.setAttribute("content", noindex ? "noindex, nofollow" : "index, follow");

    // Standard meta
    setMeta('meta[name="description"]', "content", description);

    // Open Graph
    setMeta('meta[property="og:title"]', "content", fullTitle);
    setMeta('meta[property="og:description"]', "content", description);
    setMeta('meta[property="og:type"]', "content", type);
    setMeta('meta[property="og:image"]', "content", ogImage);
    if (canonical) setMeta('meta[property="og:url"]', "content", canonical);

    // Twitter
    setMeta('meta[name="twitter:title"]', "content", fullTitle);
    setMeta('meta[name="twitter:description"]', "content", description);
    setMeta('meta[name="twitter:image"]', "content", ogImage);

    // Canonical — always set to current page URL (or explicit override)
    const canonicalHref = canonical || `${BASE_URL}${window.location.pathname}`;
    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.rel = "canonical";
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalHref;

    // og:url always matches canonical
    setMeta('meta[property="og:url"]', "content", canonicalHref);

    // hreflang. The prerendered HTML may already carry the same cluster, so
    // clear any existing alternates first rather than doubling them.
    const hreflangEls: HTMLLinkElement[] = [];
    const createHreflang = (lang: string, href: string) => {
      const el = document.createElement("link");
      el.rel = "alternate";
      el.setAttribute("hreflang", lang);
      el.href = href;
      document.head.appendChild(el);
      hreflangEls.push(el);
    };
    // A prerendered cluster that names this very URL is complete: it also lists
    // the Chinese and German article, which this hook does not know. Keep it.
    // One left over from another page (in-app navigation) goes away.
    const existing = [...document.querySelectorAll<HTMLLinkElement>('link[rel="alternate"][hreflang]')];
    const ownCluster = existing.some((el) => el.href === `${BASE_URL}${path}` || el.href === `${BASE_URL}${path}/`);
    if (ownCluster) {
      // nothing to add
    } else if (altEn && altAr) {
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => el.remove());
      createHreflang("en", altEn);
      createHreflang("ar", altAr);
      for (const [lang, twin] of localAlternatesOf(enPath)) createHreflang(lang, `${BASE_URL}${twin}`);
      createHreflang("x-default", altEn);
    } else if (hreflangAr) {
      createHreflang("en", canonicalHref);
      createHreflang("ar", hreflangAr);
      createHreflang("x-default", canonicalHref);
    } else {
      existing.forEach((el) => el.remove());
    }

    // Cleanup: restore defaults on unmount
    return () => {
      document.title = SITE_NAME;
      setMeta('meta[name="description"]', "content", DEFAULT_DESC);
      hreflangEls.forEach(el => el.remove());
    };
  }, [title, description, canonical, ogImage, type, hreflangAr, altEn, altAr, enPath, path]);
};
