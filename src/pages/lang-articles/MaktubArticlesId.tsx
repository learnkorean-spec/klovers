/** The Indonesian Maktub articles (/id/learn-arabic/articles), written for Indonesian speakers. */
import { ArticlesIndex, ArticleView, MAKTUB_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/maktubArticlesId.json";
import { localBrand } from "./localBrand";

const brand = localBrand("id", MAKTUB_BRAND, articles);

export const MaktubArticlesIndexPageId = () => <ArticlesIndex brand={brand} />;
export const MaktubArticlePageId = () => <ArticleView brand={brand} />;
