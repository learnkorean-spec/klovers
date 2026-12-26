/** The Chinese Voca articles (/zh/learn-english/articles), written for Chinese speakers. */
import { ArticlesIndex, ArticleView, VOCA_BRAND } from "@/pages/LangArticlesPages";
import articles from "@/content/vocaArticlesZh.json";
import { localBrand } from "./localBrand";

const brand = localBrand("zh", VOCA_BRAND, articles);

export const VocaArticlesIndexPageZh = () => <ArticlesIndex brand={brand} />;
export const VocaArticlePageZh = () => <ArticleView brand={brand} />;
