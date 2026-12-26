/** The Chinese Voca articles (/zh/learn-english/articles), written for Chinese speakers. */
import { ArticlesIndex, ArticleView, VOCA_BRAND, type Brand } from "@/pages/LangArticlesPages";
import type { LangArticle } from "@/content/vocaArticles";
import articles from "@/content/vocaArticlesZh.json";
import { zhPictures } from "../../../scripts/lib/zh-pictures.mjs";
import { LANG_ARTICLE_IMAGES } from "../../../scripts/lib/lang-article-images.mjs";

const brand: Brand = {
  ...VOCA_BRAND,
  articles: articles as unknown as LangArticle[],
  articlesEn: {},
  qa: {},
  // Same strings as COPY.zh in scripts/lib/lang-article-pages.mjs.
  zh: {
    title: "学英语的中文文章：发音、语法、雅思和职场英语 | Klovers",
    h1: "学英语的中文文章",
    description: `${articles.length} 篇写给中文母语者的英语学习文章：零基础入门、发音、时态和冠词、中式英语、雅思托福、面试与职场英语。`,
    intro: `${articles.length} 篇写给中文母语者的实用文章：从哪里开始，真正难在哪里，以及怎样一步步进步。`,
    pictures: Object.fromEntries(articles.map((a) => [a.slug, zhPictures(a, LANG_ARTICLE_IMAGES.voca)])),
    answers: Object.fromEntries(articles.map((a) => [a.slug, a.answer])),
    faqs: Object.fromEntries(articles.map((a) => [a.slug, a.faq])),
  },
};

export const VocaArticlesIndexPageZh = () => <ArticlesIndex brand={brand} />;
export const VocaArticlePageZh = () => <ArticleView brand={brand} />;
