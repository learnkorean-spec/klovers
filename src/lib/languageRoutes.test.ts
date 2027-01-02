import { describe, it, expect } from "vitest";
import { readFileSync } from "fs";
import { LANGUAGE_PAGE_META, PAGE_LANGUAGES } from "../../scripts/lib/language-page-meta.mjs";
import { LANGUAGE_PAGES } from "../../scripts/lib/language-pages.mjs";
import { arabicTwinOf } from "./arabicRoutes";
import { englishOfLocal, languageOfUrl, localMetaFor, localTwinOf, withoutLang } from "./languageRoutes";
import { buildSitemap } from "../../api/sitemap.xml.js";

const app = readFileSync("src/App.tsx", "utf-8");
const pages = PAGE_LANGUAGES.flatMap((lang) => LANGUAGE_PAGE_META[lang].map((p) => [lang, p.path] as const));

describe("German, Bahasa and Chinese URLs", () => {
  it("gives every language the same pages", () => {
    const paths = PAGE_LANGUAGES.map((l) => LANGUAGE_PAGE_META[l].map((p) => p.path));
    for (const list of paths) expect(list).toEqual(paths[0]);
  });

  it.each(pages)("%s %s has a route, one heading and working links", (lang, path) => {
    const url = localTwinOf(path, lang)!;
    expect(app).toContain(`<Route path="${url}"`);
    expect(englishOfLocal(url)).toBe(path);
    expect(languageOfUrl(url)).toBe(lang);
    expect(localMetaFor(url)?.description.length).toBeLessThanOrEqual(170);
    expect(arabicTwinOf(path)).not.toBeNull();
    const body: string = LANGUAGE_PAGES[lang].bodies[path];
    expect(body.match(/<h1>/g)).toHaveLength(1);
    // A link inside the copy stays in the language and opens a page that exists.
    for (const [, href] of body.matchAll(/href="(\/[^"]*)"/g))
      expect(languageOfUrl(href) === lang || ["/games", "/terms"].includes(href), href).toBe(true);
  });

  it("does not invent pages", () => {
    for (const p of ["/faq", "/games", "/blog/some-article"]) expect(localTwinOf(p, "de")).toBeNull();
    for (const l of ["en", "ar"]) expect(localTwinOf("/pricing", l)).toBeNull();
    for (const p of ["/de/faq", "/dex", "/identity", "/pricing", "/ar"]) expect(languageOfUrl(p)).toBeNull();
  });

  it("drops only the lang parameter", () => {
    expect(withoutLang("?lang=de")).toBe("");
    expect(withoutLang("?utm_source=a&lang=de")).toBe("?utm_source=a");
    expect(withoutLang("?utm_source=a%20b")).toBe("?utm_source=a%20b");
  });

  it("lists every page in the sitemap, with one identical cluster on all five", () => {
    const { xml } = buildSitemap([], "2026-12-26");
    const cluster = (loc: string) =>
      xml.split("<url>").find((b: string) => b.includes(`<loc>https://kloversegy.com${loc}</loc>`))?.match(/hreflang="[^"]+" href="[^"]+"/g);
    for (const p of LANGUAGE_PAGE_META.de.map((x) => x.path)) {
      const en = cluster(p);
      expect(en).toHaveLength(6);
      for (const l of ["ar", ...PAGE_LANGUAGES]) expect(cluster(`/${l}${p === "/" ? "" : p}`)).toEqual(en);
    }
  });
});

describe("Chinese article libraries", () => {
  it("pairs the lists only, and every /zh article URL is Chinese", () => {
    expect(localTwinOf("/learn-english/articles", "zh")).toBe("/zh/learn-english/articles");
    expect(localTwinOf("/learn-english/articles", "de")).toBe("/de/learn-english/articles");
    expect(localTwinOf("/learn-english/articles", "id")).toBe("/id/learn-english/articles");
    expect(localTwinOf("/learn-english/articles/english-for-travel", "zh")).toBeNull();
    expect(languageOfUrl("/zh/learn-english/articles/ielts-or-toefl")).toBe("zh");
    expect(englishOfLocal("/zh/learn-english/articles/ielts-or-toefl")).toBe("/learn-english/articles");
    expect(localTwinOf("/learn-arabic/articles", "zh")).toBe("/zh/learn-arabic/articles");
    expect(englishOfLocal("/zh/learn-arabic/articles/starting-arabic-from-zero")).toBe("/learn-arabic/articles");
  });
});
