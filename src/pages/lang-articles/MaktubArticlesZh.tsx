/** The Chinese Maktub articles (/zh/learn-arabic/articles), written for Chinese speakers. */
import { ArticlesIndex, ArticleView, MAKTUB_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/maktubArticlesZh.json";
import { localBrand } from "./localBrand";

const brand = localBrand("zh", MAKTUB_BRAND, articles);

export const MaktubArticlesIndexPageZh = () => <ArticlesIndex brand={brand} />;
export const MaktubArticlePageZh = () => <ArticleView brand={brand} />;
