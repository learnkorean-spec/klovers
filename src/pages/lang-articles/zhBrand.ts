/** A site's Chinese article library: its own texts, with pictures borrowed from the site's articles. */
import type { Brand } from "@/pages/LangArticlesPages";
import type { LangArticle } from "@/content/vocaArticles";
import { zhPictures } from "../../../scripts/lib/zh-pictures.mjs";
import { ZH_LIBRARY } from "../../../scripts/lib/zh-library.mjs";
import { LANG_ARTICLE_IMAGES } from "../../../scripts/lib/lang-article-images.mjs";

type ZhArticle = LangArticle & { pic: string; altHero: string; altInline: string; answer: string; faq: { q: string; a: string }[] };

export const zhBrand = (look: Omit<Brand, "articles" | "articlesEn" | "qa">, json: unknown): Brand => {
  const articles = json as ZhArticle[];
  const lib = ZH_LIBRARY[look.key];
  return {
    ...look,
    articles,
    articlesEn: {},
    qa: {},
    zh: {
      title: lib.title,
      h1: lib.h1,
      description: lib.description(articles.length),
      intro: lib.intro(articles.length),
      pictures: Object.fromEntries(articles.map((a) => [a.slug, zhPictures(a, LANG_ARTICLE_IMAGES[look.key])])),
      answers: Object.fromEntries(articles.map((a) => [a.slug, a.answer])),
      faqs: Object.fromEntries(articles.map((a) => [a.slug, a.faq])),
    },
  };
};
