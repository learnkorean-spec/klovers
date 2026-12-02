import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { chatComplete } from "../_shared/ai.ts";

// Bahasa Indonesia counterpart of batch-translate-articles (the Arabic
// version). Same OpenAI/Bedrock pipeline via _shared/ai.ts, same "insert a
// sibling row" data model (lang: "id", slug: `${slug}-id`), just a different
// target language and prompt. Mirrors translate-blog-to-arabic's `-ar`
// convention with `-id` so BlogPostPage.tsx's partner-lookup pattern can be
// extended the same way.
//
// Accepts an optional JSON body { limit?: number } so a 107-article backlog
// can be worked through in controlled batches instead of one long-running
// invocation — edge functions have a wall-clock budget, and each article
// costs an LLM call plus a 2s pacing delay.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function translateOne(supabase: any, post: any): Promise<string> {
  const idSlug = `${post.slug}-id`;

  const { data: existing } = await supabase
    .from("blog_posts")
    .select("id")
    .eq("slug", idSlug)
    .maybeSingle();

  if (existing) return `skipped:${idSlug}`;

  const prompt = `You are a professional Bahasa Indonesia translator and localization editor. Translate this blog article from English to Bahasa Indonesia, written naturally for readers in Indonesia and Malaysia.

RULES:
- Translate ALL text naturally into Bahasa Indonesia (not Malay spelling conventions — standard Indonesian)
- Keep Korean words/phrases in their original form (한글, 안녕하세요, etc.)
- Keep markdown formatting intact (##, **, -, links, etc.)
- Keep URLs unchanged
- Use natural Indonesian punctuation and sentence structure, not a literal word-for-word translation

Return ONLY a JSON object with these keys:
- title (string)
- description (string)
- content (string - full markdown)
- hero_alt (string)
- hero_caption (string)
- cta_text (string)
- keywords (array of Bahasa Indonesia keyword strings)

TITLE: ${post.title}
DESCRIPTION: ${post.description}
HERO_ALT: ${post.hero_alt || ""}
HERO_CAPTION: ${post.hero_caption || ""}
CTA_TEXT: ${post.cta_text || ""}
KEYWORDS: ${(post.keywords || []).join(", ")}

CONTENT:
${post.content}`;

  const rawContent = await chatComplete(prompt, { temperature: 0.3 });

  const jsonMatch = rawContent.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error("No JSON in AI response");
  const translated = JSON.parse(jsonMatch[0]);

  const idPost = {
    title: translated.title || post.title,
    slug: idSlug,
    description: translated.description || post.description,
    keywords: translated.keywords || post.keywords,
    article_type: post.article_type,
    hero_image: post.hero_image,
    hero_alt: translated.hero_alt || post.hero_alt,
    hero_caption: translated.hero_caption || post.hero_caption,
    hero_image_2: post.hero_image_2,
    hero_alt_2: post.hero_alt_2,
    hero_caption_2: post.hero_caption_2,
    cta_text: translated.cta_text || post.cta_text,
    cta_url: post.cta_url,
    content: translated.content || post.content,
    author: post.author,
    lang: "id",
    published: post.published,
    published_at: post.published_at,
    seo_score: post.seo_score,
  };

  const { error } = await supabase.from("blog_posts").insert(idPost);
  if (error) throw error;

  return `done:${idSlug}`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  let body: { limit?: number } = {};
  try {
    body = await req.json();
  } catch {
    // no body is fine — means "no limit"
  }

  const { data: posts, error: fetchErr } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("lang", "en")
    .eq("published", true)
    .order("published_at", { ascending: false });

  if (fetchErr) {
    return new Response(JSON.stringify({ error: fetchErr.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { data: existingId } = await supabase
    .from("blog_posts")
    .select("slug")
    .eq("lang", "id");

  const existingSlugs = new Set((existingId || []).map((a: any) => a.slug));
  let untranslated = (posts || []).filter((p: any) => !existingSlugs.has(`${p.slug}-id`));

  const totalUntranslated = untranslated.length;
  if (body.limit && body.limit > 0) {
    untranslated = untranslated.slice(0, body.limit);
  }

  console.log(`Found ${totalUntranslated} untranslated articles out of ${posts?.length || 0}; processing ${untranslated.length} this run`);

  const promise = (async () => {
    const results: string[] = [];
    for (const post of untranslated) {
      try {
        const result = await translateOne(supabase, post);
        results.push(result);
        console.log(`Translated: ${result}`);
      } catch (e: any) {
        results.push(`error:${post.slug}:${e.message}`);
        console.error(`Failed: ${post.slug}: ${e.message}`);
      }
      await new Promise(r => setTimeout(r, 2000));
    }
    console.log("Batch translation complete:", JSON.stringify(results));
  })();

  // @ts-expect-error - EdgeRuntime is available in Deno Deploy
  if (typeof EdgeRuntime !== "undefined" && EdgeRuntime.waitUntil) {
    EdgeRuntime.waitUntil(promise);
  }

  return new Response(JSON.stringify({
    message: `Translation started for ${untranslated.length} article(s) this run (${totalUntranslated} untranslated total, ${existingSlugs.size} already done).`,
    total: posts?.length || 0,
    untranslated_total: totalUntranslated,
    processing_this_run: untranslated.length,
  }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
