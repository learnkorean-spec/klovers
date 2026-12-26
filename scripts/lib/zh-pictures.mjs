/** The pictures of a Chinese article: borrowed from an existing Voca article (`pic`), with Chinese alt text. */
export function zhPictures(article, images) {
  const pics = images?.[article.pic];
  if (!pics?.hero) throw new Error(`lang-article-pages: Chinese article ${article.slug} names picture ${article.pic}, which does not exist`);
  return {
    hero: { ...pics.hero, altEn: article.altHero, altAr: article.altHero },
    thumb: pics.thumb,
    ...(pics.inline ? { inline: { ...pics.inline, altEn: article.altInline, altAr: article.altInline } } : {}),
  };
}
