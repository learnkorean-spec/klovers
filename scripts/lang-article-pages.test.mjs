/**
 * The Voca / Buda articles must reach crawlers with their own head and body,
 * not the generic SPA shell ("Klovers" / "Klovers." / empty body).
 */
import { describe, it, expect } from "vitest";
import { articleLead } from "./lib/article-lead.mjs";
import {
  LANG_BRANDS,
  buildLangArticleRoutes,
  buildArticleBody,
  moreArticles,
  buildIndexBody,
} from "./lib/lang-article-pages.mjs";

const BASE = "https://kloversegy.com";

const article = (n) => ({
  slug: `slug-${n}`,
  title: `عنوان ${n}`,
  description: `وصف ${n}`,
  minutes: 3,
  sections: [{ heading: `قسم ${n}`, paragraphs: [`فقرة <b>${n}</b> & اختبار`] }],
});

const english = (n) => ({
  title: `Title ${n}`,
  description: `Description ${n}`,
  sections: [{ heading: `Section ${n}`, paragraphs: [`Paragraph ${n}`] }],
});

const pic = (slug) => ({
  hero: { src: `/images/articles/x/${slug}.jpg`, altEn: `Hero ${slug}`, altAr: `صورة ${slug}` },
  inline: { src: `/images/articles/x/${slug}-2.jpg`, altEn: `Inline ${slug}`, altAr: `صورة ثانية ${slug}` },
});

const brands = LANG_BRANDS.map((b) => ({
  ...b,
  articles: [article(1), article(2), article(3)],
  articlesEn: { "slug-1": english(1), "slug-2": english(2), "slug-3": english(3) },
  images: { "slug-1": pic("slug-1") },
}));

describe("buildLangArticleRoutes", () => {
  const routes = buildLangArticleRoutes(BASE, brands);

  it("makes one index plus one route per article, per brand, in both languages", () => {
    expect(routes).toHaveLength(LANG_BRANDS.length * 2 * (1 + 3));
    expect(LANG_BRANDS.map((b) => b.key)).toEqual(["voca", "buda", "maktub"]);
  });

  it("gives every route its own head in its own language, never the generic one", () => {
    for (const r of routes) {
      expect(r.lang).toBe(r.path.startsWith("/ar/") ? "ar" : "en");
      expect(r.title).not.toBe("Klovers");
      expect(r.description.length).toBeGreaterThanOrEqual(5);
    }
    const en = routes.find((r) => r.path === "/learn-english/articles/slug-2");
    expect(en.title).toBe("Title 2 | Klovers");
    expect(en.body).toContain('lang="en" dir="ltr"');
    expect(en.body).toContain("Paragraph 2");
    expect(en.body).not.toMatch(/[\u0600-\u06FF]/);
    const ar = routes.find((r) => r.path === "/ar/learn-english/articles/slug-2");
    expect(ar.title).toBe("عنوان 2 | Klovers");
    expect(ar.body).toContain('lang="ar" dir="rtl"');
  });

  it("uses the paths the app and the sitemap use, each with the en/ar pair", () => {
    const paths = routes.map((r) => r.path);
    for (const p of ["/learn-english/articles", "/learn-english/articles/slug-2", "/learn-hungarian/articles/slug-3"]) {
      expect(paths).toContain(p);
      expect(paths).toContain(`/ar${p}`);
      for (const r of routes.filter((x) => x.path === p || x.path === `/ar${p}`)) {
        expect(r.alternates).toEqual({ en: p, ar: `/ar${p}` });
      }
    }
    expect(new Set(paths).size).toBe(paths.length);
  });

  it("carries the article's picture into og:image, the JSON-LD and the body", () => {
    const en = routes.find((r) => r.path === "/learn-english/articles/slug-1");
    expect(en.image).toBe("/images/articles/x/slug-1.jpg");
    expect(en.imageAlt).toBe("Hero slug-1");
    expect(en.body).toContain('src="/images/articles/x/slug-1.jpg"');
    expect(en.body).toContain('src="/images/articles/x/slug-1-2.jpg"');
    const ar = routes.find((r) => r.path === "/ar/learn-english/articles/slug-1");
    expect(ar.imageAlt).toBe("صورة slug-1");
    expect(routes.find((r) => r.path === "/learn-english/articles/slug-2").image).toBeUndefined();
  });

  it("names Reham as the author", () => {
    expect(routes.find((r) => r.path === "/learn-english/articles/slug-1").author.name).toBe("Reham Elshrkawy");
  });

  it("refuses an article with no English edition", () => {
    expect(() => buildLangArticleRoutes(BASE, [{ ...brands[0], articlesEn: {} }])).toThrow(/English edition/);
  });

  it("writes exactly one h1 per body (prerender-meta fails the build otherwise)", () => {
    for (const r of routes) {
      expect((r.body.match(/<h1[\s>]/g) || []).length).toBe(1);
    }
  });

  it("marks articles as Article JSON-LD with dates, and the index as a collection", () => {
    const art = routes.find((r) => r.path === "/learn-english/articles/slug-1");
    expect(art.articleLd).toBe(true);
    expect(art.published).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const idx = routes.find((r) => r.path === "/learn-hungarian/articles");
    expect(idx.pageLd["@type"]).toBe("CollectionPage");
  });

  it("escapes article text and links on to the next article", () => {
    const body = buildArticleBody(brands[0], brands[0].articles[2], brands[0].articles[0]);
    expect(body).toContain("&lt;b&gt;3&lt;/b&gt; &amp; اختبار");
    expect(body).not.toContain("<b>3</b>");
    expect(body).toContain('href="/ar/learn-english/articles/slug-1"');
    const en = buildArticleBody(brands[0], brands[0].articles[2], brands[0].articles[0], [], "en");
    expect(en).toContain('href="/learn-english/articles/slug-1"');
  });

  it("adds related-article links beyond the next one, never to itself", () => {
    const list = brands[0].articles;
    const more = moreArticles(list, 0);
    expect(more.length).toBeGreaterThan(0);
    expect(more).not.toContain(list[0]);
    const body = buildArticleBody(brands[0], list[0], list[1], more);
    expect(body).toContain("مقالات ذات صلة");
    for (const m of more) expect(body).toContain(`href="/ar/learn-english/articles/${m.slug}"`);
    expect(buildArticleBody(brands[0], list[0], list[1])).not.toContain("مقالات ذات صلة");
  });

  it("refuses an empty library instead of shipping an empty index", () => {
    expect(() => buildLangArticleRoutes(BASE, [{ ...LANG_BRANDS[0], articles: [] }])).toThrow();
  });
});

describe("maktub (moved in from mkatub.kloversegy.com)", () => {
  const routes = buildLangArticleRoutes(BASE, brands);
  const maktub = brands.find((b) => b.key === "maktub");

  it("lives under /learn-arabic and books on #trial-booking", () => {
    const en = routes.find((r) => r.path === "/learn-arabic/articles/slug-1");
    const ar = routes.find((r) => r.path === "/ar/learn-arabic/articles/slug-1");
    expect(en.alternates).toEqual({ en: "/learn-arabic/articles/slug-1", ar: "/ar/learn-arabic/articles/slug-1" });
    expect(en.body).toContain('href="/learn-arabic#trial-booking"');
    expect(ar.body).toContain('href="/ar/learn-arabic#trial-booking"');
    expect(ar.title).toBe("عنوان 1 | Klovers");
  });

  it("never says 'explained in Arabic' to people learning Arabic", () => {
    const idx = routes.find((r) => r.path === "/ar/learn-arabic/articles");
    expect(idx.title).not.toContain("بشرح بالعربية");
    expect(routes.find((r) => r.path === "/ar/learn-english/articles").title).toContain("بشرح بالعربية");
  });

  it("skips the h2 of an opening section with no heading", () => {
    const a = { ...article(9), sections: [{ heading: "", paragraphs: ["Intro"] }, { heading: "H", paragraphs: ["Body"] }] };
    const body = buildArticleBody(maktub, a, article(1), [], "en");
    expect(body).toContain("<section><p>Intro</p></section>");
    expect(body.match(/<h2>/g)).toHaveLength(1);
  });
});

describe("LANG_ARTICLE_IMAGES", async () => {
  const { existsSync } = await import("fs");
  const { LANG_ARTICLE_IMAGES } = await import("./lib/lang-article-images.mjs");
  it("points only at files that ship, with alt text in both languages", () => {
    for (const brand of Object.values(LANG_ARTICLE_IMAGES)) {
      for (const pics of Object.values(brand)) {
        for (const pic of [pics.hero, pics.inline].filter(Boolean)) {
          expect(existsSync(`public${pic.src}`)).toBe(true);
          expect(pic.altEn.length).toBeGreaterThan(5);
          expect(pic.altAr).toMatch(/[؀-ۿ]/);
        }
        if (pics.thumb) expect(existsSync(`public${pics.thumb}`)).toBe(true);
      }
    }
  });
});

describe("Arabic Buda index has text of its own", () => {
  const buda = LANG_BRANDS.find((b) => b.key === "buda");
  const voca = LANG_BRANDS.find((b) => b.key === "voca");
  it("shows the Arabic note only on the Arabic Buda index, identical to the React page", async () => {
    const { readFileSync } = await import("fs");
    expect(buda.hubNoteAr).toMatch(/[؀-ۿ]/);
    expect(buildIndexBody(buda, [article(1)], "ar")).toContain(buda.hubNoteAr);
    expect(buildIndexBody(buda, [article(1)], "en")).not.toContain(buda.hubNoteAr);
    expect(buildIndexBody(voca, [article(1)], "ar")).not.toContain(buda.hubNoteAr);
    expect(readFileSync("src/pages/LangArticlesPages.tsx", "utf8")).toContain(buda.hubNoteAr);
  });
});

describe("Arabic Buda index shows a lead from each article", () => {
  const buda = LANG_BRANDS.find((b) => b.key === "buda");
  const voca = LANG_BRANDS.find((b) => b.key === "voca");
  const long = { slug: "x", title: "t", description: "d", sections: [{ paragraphs: [("كلمة ").repeat(80)] }] };
  it("cuts at a word boundary and adds an ellipsis only when it cut", () => {
    const lead = articleLead(long);
    expect(lead.length).toBeLessThanOrEqual(172);
    expect(lead.endsWith("…")).toBe(true);
    expect(articleLead({ sections: [{ paragraphs: ["قصيرة"] }] })).toBe("قصيرة");
    expect(articleLead({})).toBe("");
  });
  it("prints the lead on the Arabic Buda hub only", () => {
    const lead = articleLead(long);
    expect(buildIndexBody(buda, [long], "ar")).toContain(lead);
    expect(buildIndexBody(buda, [long], "en")).not.toContain(lead);
    expect(buildIndexBody(voca, [long], "ar")).not.toContain(lead);
  });
});
