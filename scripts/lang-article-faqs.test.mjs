/** FAQ blocks under the Voca / Buda / maktub articles: real slugs, both languages, page text = JSON-LD. */
import { describe, it, expect } from "vitest";
import { langArticleFaq, langArticleAnswer, LANG_ARTICLE_FAQ_SLUGS, FAQ_HEADING, ANSWER_HEADING } from "./lib/lang-article-faqs.mjs";
import { ENGLISH_ARTICLE_SLUGS, HUNGARIAN_ARTICLE_SLUGS, ARABIC_ARTICLE_SLUGS } from "./lib/lang-articles.mjs";
import { SEO_TITLES } from "./lib/lang-article-titles.mjs";
import { LANG_BRANDS, buildLangArticleRoutes } from "./lib/lang-article-pages.mjs";

const SLUGS = { voca: ENGLISH_ARTICLE_SLUGS, buda: HUNGARIAN_ARTICLE_SLUGS, maktub: ARABIC_ARTICLE_SLUGS };

describe("lang-article short titles", () => {
  it("belong to real articles and fit in a search result", () => {
    const all = Object.values(SLUGS).flat();
    for (const [slug, t] of Object.entries(SEO_TITLES)) {
      expect(all).toContain(slug);
      for (const s of Object.values(t)) expect([...s].length, s).toBeLessThanOrEqual(60);
    }
  });
});

describe("lang-article FAQs", () => {
  it("only names articles that exist, with full pairs in each language", () => {
    for (const [brand, slugs] of Object.entries(LANG_ARTICLE_FAQ_SLUGS)) {
      for (const slug of slugs) {
        expect(SLUGS[brand], `${brand}/${slug}`).toContain(slug);
        for (const lang of ["en", "ar"]) {
          const faq = langArticleFaq(brand, slug, lang);
          expect(faq.length, slug).toBeGreaterThanOrEqual(2);
          for (const { q, a } of faq) {
            expect(q.length).toBeGreaterThan(9);
            expect(a.length, q).toBeGreaterThan(3);
            expect(q + a).not.toMatch(/[–—]/);
            if (lang === "ar") expect(q).toMatch(/؟$/);
            else expect(q).toMatch(/\?$/);
          }
        }
      }
    }
  });

  it("gives every article a quick answer in both languages, near the top of the body", () => {
    for (const [brand, slugs] of Object.entries(SLUGS)) {
      for (const slug of slugs) {
        const en = langArticleAnswer(brand, slug, "en");
        const ar = langArticleAnswer(brand, slug, "ar");
        expect(en?.length, `${brand}/${slug}`).toBeGreaterThan(80);
        expect(ar?.length, `${brand}/${slug}`).toBeGreaterThan(80);
        expect(ar).toMatch(/[\u0600-\u06ff]/);
        expect(en + ar).not.toMatch(/[–—]/);
      }
    }
    const slug = "articles-a-an-the";
    const art = { slug, title: "t", description: "d", minutes: 2, sections: [{ heading: "h", paragraphs: ["p"] }] };
    const voca = LANG_BRANDS.find((b) => b.key === "voca");
    const [r] = buildLangArticleRoutes("https://kloversegy.com", [{ ...voca, articles: [art], articlesEn: { [slug]: art } }])
      .filter((x) => x.path === `/learn-english/articles/${slug}`);
    expect(r.body.indexOf(ANSWER_HEADING.en)).toBeGreaterThan(0);
    expect(r.body.indexOf(ANSWER_HEADING.en)).toBeLessThan(r.body.indexOf("<h2>h</h2>"));
  });

  it("puts the same questions in the body and in route.faq, and nothing where there is no FAQ", () => {
    const slug = "british-or-american-english";
    const art = (s) => ({ slug: s, title: s, description: s, minutes: 2, sections: [{ heading: "h", paragraphs: ["p"] }] });
    const voca = LANG_BRANDS.find((b) => b.key === "voca");
    const routes = buildLangArticleRoutes("https://kloversegy.com", [
      { ...voca, articles: [art(slug), art("no-faq-here")], articlesEn: { [slug]: art(slug), "no-faq-here": art("no-faq-here") } },
    ]);
    for (const [path, lang] of [[`/learn-english/articles/${slug}`, "en"], [`/ar/learn-english/articles/${slug}`, "ar"]]) {
      const r = routes.find((x) => x.path === path);
      expect(r.faq).toHaveLength(3);
      expect(r.body).toContain(FAQ_HEADING[lang]);
      for (const { q } of r.faq) expect(r.body).toContain(`<h3>${q}</h3>`);
    }
    const plain = routes.find((x) => x.path === "/learn-english/articles/no-faq-here");
    expect(plain.faq).toBeUndefined();
    expect(plain.body).not.toContain(FAQ_HEADING.en);
  });
});
