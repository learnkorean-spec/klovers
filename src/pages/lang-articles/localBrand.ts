/** A site's Chinese or German article library: its own texts, with pictures borrowed from the site's articles. */
import type { Brand } from "@/pages/LangArticlesPages";
import type { LangArticle } from "@/content/vocaArticles";
import { zhPictures } from "../../../scripts/lib/zh-pictures.mjs";
import { LOCAL_LIBRARIES } from "../../../scripts/lib/zh-library.mjs";
import { LANG_ARTICLE_IMAGES } from "../../../scripts/lib/lang-article-images.mjs";

type LocalArticle = LangArticle & { pic: string; altHero: string; altInline: string; answer: string; faq: { q: string; a: string }[] };

export const localBrand = (lang: "zh" | "de" | "id", look: Omit<Brand, "articles" | "articlesEn" | "qa">, json: unknown): Brand => {
  const articles = json as LocalArticle[];
  const lib = LOCAL_LIBRARIES[lang][look.key];
  return {
    ...look,
    articles,
    articlesEn: {},
    qa: {},
    local: {
      lang,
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
