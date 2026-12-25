import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { extractFaqEntries } from "./lib/faq-parser.mjs";
import { htmlTagFor, languageOf, ogLocaleOf } from "./lib/document-language.mjs";
import { countWords, readingMinutes } from "../src/lib/articleVocab";

const articles = JSON.parse(readFileSync("scripts/data/blog-articles-zh.json", "utf8"));
const slugs = new Set(articles.map((a) => a.slug));

describe("Chinese blog articles", () => {
  it.each(articles.map((a) => [a.slug, a]))("%s is complete", (_slug, a) => {
    expect(extractFaqEntries(a.content)).toHaveLength(3);
    expect(a.content.startsWith("**简单回答**：")).toBe(true);
    expect(a.content).not.toMatch(/[—–]/);
    expect(existsSync(`public${a.hero_image}`)).toBe(true);
    for (const [, to] of a.content.matchAll(/\]\(\/blog\/([^)]+)\)/g)) expect(slugs.has(to)).toBe(true);
    expect(readingMinutes(countWords(a.content))).toBeGreaterThan(1);
  });

  it("declares Simplified Chinese", () => {
    const route = { post: { lang: "zh" } };
    expect(htmlTagFor(languageOf(route))).toBe('<html lang="zh-CN" dir="ltr">');
    expect(ogLocaleOf("zh")).toBe("zh_CN");
  });
});
