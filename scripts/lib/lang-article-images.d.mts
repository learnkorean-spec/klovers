export interface ArticlePicture {
  src: string;
  altEn: string;
  altAr: string;
  width: number;
  height: number;
}
export interface ArticlePictures {
  hero?: ArticlePicture;
  inline?: ArticlePicture;
  thumb?: string;
}
export const LANG_ARTICLE_IMAGES: Record<"voca" | "buda" | "maktub", Record<string, ArticlePictures>>;
