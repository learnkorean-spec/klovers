import type { ArticlePicture } from "./lang-article-images.mjs";
export function zhPictures(
  article: { slug: string; pic: string; altHero: string; altInline: string },
  images: Record<string, { hero?: ArticlePicture; inline?: ArticlePicture; thumb?: string }>,
): { hero: ArticlePicture; inline?: ArticlePicture; thumb?: string };
