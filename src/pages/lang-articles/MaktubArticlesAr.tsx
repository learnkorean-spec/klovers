/** The /ar edition of the Maktub article pages: Arabic texts only, the English file is not downloaded. */
import { MAKTUB_ARTICLES } from "@/content/maktubArticles";
import { ArticlesIndex, ArticleView, MAKTUB_BRAND, type Brand } from "@/pages/LangArticlesPages";
import qa from "../../../scripts/lib/lang-article-qa/maktub.mjs";

const brand: Brand = { ...MAKTUB_BRAND, articles: MAKTUB_ARTICLES, articlesEn: {}, qa };

export const MaktubArticlesIndexPageAr = () => <ArticlesIndex brand={brand} />;
export const MaktubArticlePageAr = () => <ArticleView brand={brand} />;
