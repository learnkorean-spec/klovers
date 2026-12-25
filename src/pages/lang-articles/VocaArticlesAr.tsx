/** The /ar edition of the Voca article pages: Arabic texts only, the English file is not downloaded. */
import { VOCA_ARTICLES } from "@/content/vocaArticles";
import { ArticlesIndex, ArticleView, VOCA_BRAND, type Brand } from "@/pages/LangArticlesPages";
import qa from "../../../scripts/lib/lang-article-qa/voca.mjs";

const brand: Brand = { ...VOCA_BRAND, articles: VOCA_ARTICLES, articlesEn: {}, qa };

export const VocaArticlesIndexPageAr = () => <ArticlesIndex brand={brand} />;
export const VocaArticlePageAr = () => <ArticleView brand={brand} />;
