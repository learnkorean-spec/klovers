/** The German Maktub articles (/de/learn-arabic/articles), written for German speakers. */
import { ArticlesIndex, ArticleView, MAKTUB_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/maktubArticlesDe.json";
import { localBrand } from "./localBrand";

const brand = localBrand("de", MAKTUB_BRAND, articles);

export const MaktubArticlesIndexPageDe = () => <ArticlesIndex brand={brand} />;
export const MaktubArticlePageDe = () => <ArticleView brand={brand} />;
