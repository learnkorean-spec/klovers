-- The view counter (view_count) and internal scores also moved updated_at, so dateModified and the
-- sitemap's lastmod changed on every page view. Only a change to what readers see counts as an edit now.
create or replace trigger update_blog_posts_updated_at
  before update of title, slug, description, keywords, article_type, hero_image, hero_alt, hero_caption,
    hero_image_2, hero_alt_2, hero_caption_2, cta_text, cta_url, content, author, lang, published, published_at
  on public.blog_posts
  for each row execute function public.update_updated_at_column();
