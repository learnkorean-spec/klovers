import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DE_ARTICLE_PATHS, ID_ARTICLE_PATHS, LANG_ARTICLE_PATHS, ZH_ARTICLE_PATHS } from "./lib/lang-articles.mjs";
import { LOCAL_LIBRARIES } from "./lib/zh-library.mjs";
import { LANG_ARTICLE_IMAGES } from "./lib/lang-article-images.mjs";
import { LANG_BRANDS, buildLocalArticleRoutes } from "./lib/lang-article-pages.mjs";
import { htmlTagFor, languageOf } from "./lib/document-language.mjs";
import { ZH_TEASER } from "../src/content/articleTitlesZh.ts";
import { ID_TEASER } from "../src/content/articleTitlesId.ts";
import { DE_TEASER } from "../src/content/articleTitlesDe.ts";

const vercel = readFileSync("vercel.json", "utf8");
const app = readFileSync("src/App.tsx", "utf8");

const EDITIONS = [
  { lang: "zh", name: "Chinese", PATHS: ZH_ARTICLE_PATHS, TEASER: ZH_TEASER, tag: '<html lang="zh-CN" dir="ltr">' },
  { lang: "de", name: "German", PATHS: DE_ARTICLE_PATHS, TEASER: DE_TEASER, tag: '<html lang="de" dir="ltr">' },
  { lang: "id", name: "Indonesian", PATHS: ID_ARTICLE_PATHS, TEASER: ID_TEASER, tag: '<html lang="id" dir="ltr">' },
];

for (const { lang, name, PATHS, TEASER, tag } of EDITIONS) for (const brand of LANG_BRANDS) {
  const lib = LOCAL_LIBRARIES[lang][brand.key];
  const articles = JSON.parse(readFileSync(`src/content/${lib.file}`, "utf8"));
  const list = `/${lang}${brand.path}/articles`;
  // A library with no articles yet must not be reachable from anywhere.
  if (!articles.length) {
    it(`${brand.name} has no ${name} library yet, and nothing links to one`, () => {
      expect(TEASER[brand.path]).toBeUndefined();
      expect(PATHS.some((p) => p.startsWith(list))).toBe(false);
    });
    continue;
  }
  const routes = buildLocalArticleRoutes("https://kloversegy.com", { ...brand, images: LANG_ARTICLE_IMAGES[brand.key] }, articles, lang);

  describe(`${name} ${brand.name} articles`, () => {
    it("lists the same articles for the sitemap, the landing page, the router and Vercel", () => {
      expect(PATHS.filter((p) => p.startsWith(list))).toEqual([list, ...articles.map((a) => `${list}/${a.slug}`)]);
      expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length);
      expect(new Set(articles.map((a) => a.title)).size).toBe(articles.length);
      expect(TEASER[brand.path].count).toBe(articles.length);
      expect(TEASER[brand.path].list.map((a) => a.slug)).toEqual(articles.slice(0, 3).map((a) => a.slug));
      expect(vercel).toContain(`${list.slice(1)}|`);
      expect(app).toContain(`path="${list}/:slug"`);
    });

    it("every article is complete and has no AI-style dash", () => {
      for (const a of articles) {
        expect(a.sections.length, a.slug).toBeGreaterThanOrEqual(4);
        expect(a.faq.length, a.slug).toBe(3);
        expect(a.faq.every((f) => f.q && f.a), a.slug).toBe(true);
        expect(a.answer && a.altHero && a.altInline, a.slug).toBeTruthy();
        expect(JSON.stringify(a), a.slug).not.toMatch(/[—–]/);
      }
    });

    it("prerenders one page each, with the FAQ and links that exist", () => {
      expect(routes).toHaveLength(articles.length + 1);
      const paths = new Set(routes.map((r) => r.path));
      for (const r of routes) {
        expect(htmlTagFor(languageOf(r))).toBe(tag);
        // The English twin, when there is one: same path without the language prefix.
        const en = r.path.replace(/^\/(?:zh|de|id)/, "");
        if (LANG_ARTICLE_PATHS.includes(en)) expect(r.alternates).toEqual({ en, ar: `/ar${en}` });
        else expect(r.alternates).toBeUndefined();
        for (const [, href] of r.body.matchAll(new RegExp(`href="(/${lang}[^"]*)"`, "g"))) expect(paths.has(href), href).toBe(true);
      }
      expect(routes[1].faq).toHaveLength(3);
    });
  });
}
