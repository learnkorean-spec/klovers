import { describe, it, expect } from "vitest";
import { wordsTable, articleSources, SOURCE_SLUGS, WORDS_HEADING, SOURCES_HEADING } from "./lib/lang-article-extras.mjs";
import buda from "./lib/lang-article-words/buda.mjs";
import maktub from "./lib/lang-article-words/maktub.mjs";
import { LANG_BRANDS, buildArticleBody } from "./lib/lang-article-pages.mjs";
import { VOCA_ARTICLES } from "../src/content/vocaArticles";
import { BUDA_ARTICLES } from "../src/content/budaArticles";
import { MAKTUB_ARTICLES } from "../src/content/maktubArticles";

const slugs = (list) => new Set(list.map((a) => a.slug));

describe("article words tables", () => {
  it.each([["buda", buda, BUDA_ARTICLES], ["maktub", maktub, MAKTUB_ARTICLES]])("%s rows are complete and belong to an article", (_k, rows, articles) => {
    const known = slugs(articles);
    for (const [slug, list] of Object.entries(rows)) {
      expect(known.has(slug), slug).toBe(true);
      expect(list.length, slug).toBeGreaterThanOrEqual(5);
      expect(new Set(list.map((r) => r[0])).size, slug).toBe(list.length);
      for (const r of list) {
        expect(r).toHaveLength(3);
        for (const v of r) expect(v.trim(), slug).toBeTruthy();
      }
    }
  });
  it("shows Hungarian with the reader's language, and maktub in English only", () => {
    const slug = "hungarian-dative-nak-nek";
    expect(wordsTable("buda", buda, slug, "en").rows[2]).toEqual(["nekem", "to me"]);
    expect(wordsTable("buda", buda, slug, "ar").rows[2]).toEqual(["nekem", "لي"]);
    expect(wordsTable("maktub", maktub, Object.keys(maktub)[0], "ar")).toBeNull();
    expect(wordsTable("voca", undefined, "x", "en")).toBeNull();
  });
  it("is in the crawler HTML", () => {
    const brand = LANG_BRANDS.find((b) => b.key === "buda");
    const a = BUDA_ARTICLES.find((x) => x.slug === "hungarian-dative-nak-nek");
    const html = buildArticleBody(brand, a, BUDA_ARTICLES[0], [], "ar", {});
    expect(html).toContain(WORDS_HEADING.ar);
    expect(html).toContain('<td lang="hu" dir="auto">nekem</td>');
  });
});

describe("official sources", () => {
  it("point at existing articles and https pages", () => {
    const known = new Set([...slugs(VOCA_ARTICLES), ...slugs(BUDA_ARTICLES), ...slugs(MAKTUB_ARTICLES)]);
    for (const slug of SOURCE_SLUGS) {
      expect(known.has(slug), slug).toBe(true);
      for (const lang of ["en", "ar"]) for (const s of articleSources(slug, lang)) {
        expect(s.url).toMatch(/^https:\/\//);
        expect(s.label).toBeTruthy();
      }
    }
    expect(SOURCES_HEADING.ar).toBeTruthy();
  });
});
