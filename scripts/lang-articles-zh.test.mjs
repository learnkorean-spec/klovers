import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ZH_ARTICLE_PATHS } from "./lib/lang-articles.mjs";
import { ZH_LIBRARY } from "./lib/zh-library.mjs";
import { LANG_ARTICLE_IMAGES } from "./lib/lang-article-images.mjs";
import { LANG_BRANDS, buildZhArticleRoutes } from "./lib/lang-article-pages.mjs";
import { htmlTagFor, languageOf } from "./lib/document-language.mjs";
import { ZH_TEASER } from "../src/content/articleTitlesZh.ts";

const vercel = readFileSync("vercel.json", "utf8");
const app = readFileSync("src/App.tsx", "utf8");

for (const brand of LANG_BRANDS) {
  const lib = ZH_LIBRARY[brand.key];
  const articles = JSON.parse(readFileSync(`src/content/${lib.file}`, "utf8"));
  const list = `/zh${brand.path}/articles`;
  // A library with no articles yet must not be reachable from anywhere.
  if (!articles.length) {
    it(`${brand.name} has no Chinese library yet, and nothing links to one`, () => {
      expect(ZH_TEASER[brand.path]).toBeUndefined();
      expect(ZH_ARTICLE_PATHS.some((p) => p.startsWith(list))).toBe(false);
    });
    continue;
  }
  const routes = buildZhArticleRoutes("https://kloversegy.com", { ...brand, images: LANG_ARTICLE_IMAGES[brand.key] }, articles);

  describe(`Chinese ${brand.name} articles`, () => {
    it("lists the same articles for the sitemap, the landing page, the router and Vercel", () => {
      expect(ZH_ARTICLE_PATHS.filter((p) => p.startsWith(list))).toEqual([list, ...articles.map((a) => `${list}/${a.slug}`)]);
      expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length);
      expect(new Set(articles.map((a) => a.title)).size).toBe(articles.length);
      expect(ZH_TEASER[brand.path].count).toBe(articles.length);
      expect(ZH_TEASER[brand.path].list.map((a) => a.slug)).toEqual(articles.slice(0, 3).map((a) => a.slug));
      expect(vercel).toContain(`${list.slice(1)}|${list.slice(1)}/[^/]+`);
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

    it("prerenders one Chinese page each, with the FAQ and links that exist", () => {
      expect(routes).toHaveLength(articles.length + 1);
      const paths = new Set(routes.map((r) => r.path));
      for (const r of routes) {
        expect(htmlTagFor(languageOf(r))).toBe('<html lang="zh-CN" dir="ltr">');
        expect(r.alternates).toBeUndefined();
        for (const [, href] of r.body.matchAll(/href="(\/zh[^"]*)"/g)) expect(paths.has(href), href).toBe(true);
      }
      expect(routes[1].faq).toHaveLength(3);
    });
  });
}
