import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { VOCA_ZH_SLUGS } from "./lib/lang-articles.mjs";
import { LANG_ARTICLE_IMAGES } from "./lib/lang-article-images.mjs";
import { LANG_BRANDS, buildZhArticleRoutes } from "./lib/lang-article-pages.mjs";
import { htmlTagFor, languageOf } from "./lib/document-language.mjs";

const articles = JSON.parse(readFileSync("src/content/vocaArticlesZh.json", "utf8"));
const teaser = readFileSync("src/content/articleTitlesZh.ts", "utf8");
const routes = buildZhArticleRoutes("https://kloversegy.com", { ...LANG_BRANDS[0], images: LANG_ARTICLE_IMAGES.voca }, articles);

describe("Chinese Voca articles", () => {
  it("lists the same articles for the sitemap and the landing page", () => {
    expect(VOCA_ZH_SLUGS).toEqual(articles.map((a) => a.slug));
    expect(new Set(VOCA_ZH_SLUGS).size).toBe(articles.length);
    expect(teaser).toContain(`VOCA_ZH_COUNT = ${articles.length};`);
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
