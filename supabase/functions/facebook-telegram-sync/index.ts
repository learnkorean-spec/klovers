// Polls the Klovers Facebook Page for new posts and forwards each new one
// (photo + caption, or text-only) into the Klovers Academy Telegram group.
// Run on a schedule via trigger_facebook_telegram_sync() / pg_cron.
import { createClient } from "npm:@supabase/supabase-js@2.57.2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const GRAPH = "https://graph.facebook.com/v25.0";
const PAGE_ID = Deno.env.get("facebook_page_id") ?? "2190017347877607";

const TELEGRAM_TARGET_CHAT_ID = -1001890232265; // Klovers Academy group

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function isAuthorizedServiceCall(req: Request): boolean {
  const header = req.headers.get("authorization")?.trim();
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
  return !!token && token === SERVICE_ROLE_KEY;
}

// The secret may hold a Page token, a user token or a business system-user
// token. Only the Page's own token can list its posts, so exchange it first.
async function getPageToken(stored: string): Promise<string> {
  try {
    const r = await fetch(`${GRAPH}/${PAGE_ID}?fields=access_token&access_token=${stored}`);
    const p = await r.json();
    if (typeof p?.access_token === "string" && p.access_token) return p.access_token;
  } catch {
    // keep the stored token
  }
  return stored;
}

async function getTelegramToken(supabase: ReturnType<typeof createClient>) {
  const { data, error } = await supabase.rpc("telegram_bot_config");
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row?.bot_token) throw new Error("telegram config missing from vault");
  return row.bot_token as string;
}

type FbPost = {
  id: string;
  message?: string;
  created_time: string;
  permalink_url?: string;
  full_picture?: string;
};

Deno.serve(async (req) => {
  if (!isAuthorizedServiceCall(req)) return json({ error: "Unauthorized" }, 401);

  // Read the secret per request so a rotated token is used straight away.
  const stored = Deno.env.get("facebook_page_access_token");
  if (!stored) return json({ error: "facebook_page_access_token secret not set" }, 500);

  const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

  let telegramToken: string;
  try {
    telegramToken = await getTelegramToken(supabase);
  } catch (e) {
    console.error(e);
    return json({ error: "telegram config error" }, 500);
  }

  const pageToken = await getPageToken(stored);
  const fbRes = await fetch(
    `${GRAPH}/${PAGE_ID}/posts?fields=id,message,created_time,permalink_url,full_picture&limit=10&access_token=${pageToken}`,
  );
  const fbJson = await fbRes.json();
  if (!fbRes.ok || !fbJson.data) {
    console.error("facebook fetch failed", fbJson?.error?.code, fbJson?.error?.message);
    return json({ error: "facebook fetch failed", code: fbJson?.error?.code ?? null }, 502);
  }

  const posts = fbJson.data as FbPost[];
  const { data: already, error: seenErr } = await supabase
    .from("fb_telegram_sync_log")
    .select("post_id")
    .in("post_id", posts.map((p) => p.id));
  // Without the log we cannot tell old posts from new ones, so send nothing.
  if (seenErr) {
    console.error("fb_telegram_sync_log read failed", seenErr);
    return json({ error: "sync log unavailable" }, 500);
  }
  const seen = new Set((already ?? []).map((r: { post_id: string }) => r.post_id));
  const newPosts = posts.filter((p) => !seen.has(p.id)).reverse();

  let sent = 0;
  for (const post of newPosts) {
    const caption = [post.message, post.permalink_url].filter(Boolean).join("\n\n");
    let ok = false;
    if (post.full_picture) {
      const res = await fetch(`https://api.telegram.org/bot${telegramToken}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_TARGET_CHAT_ID,
          photo: post.full_picture,
          caption: caption.slice(0, 1024),
        }),
      });
      ok = res.ok;
      if (!ok) console.error("sendPhoto failed", post.id, res.status, await res.text());
    } else if (caption) {
      const res = await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: TELEGRAM_TARGET_CHAT_ID, text: caption }),
      });
      ok = res.ok;
      if (!ok) console.error("sendMessage failed", post.id, res.status, await res.text());
    } else {
      ok = true;
    }

    const { error: insErr } = await supabase
      .from("fb_telegram_sync_log")
      .insert({ post_id: post.id, posted_at: post.created_time, forwarded: ok });
    if (insErr) console.error("failed to log fb_telegram_sync_log", post.id, insErr);
    if (ok) sent++;
  }

  return json({ checked: posts.length, new: newPosts.length, sent });
});
