import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Per-instance limiter, same approach as submit-lead.
const hits = new Map<string, number[]>();
function limited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 4) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("cf-connecting-ip") ||
      "unknown";
    if (limited(ip)) return json({ error: "Too many messages. Please try again in a minute." }, 429);

    const body = await req.json();

    // Honeypot: real visitors never fill this hidden field. Answer success so a
    // bot learns nothing, and store nothing.
    if (typeof body.website === "string" && body.website.trim() !== "") {
      return json({ success: true });
    }

    const message = str(body.message, 1500);
    const email = str(body.email, 254).toLowerCase();
    const phone = str(body.phone, 30);
    const name = str(body.name, 100);

    if (message.length < 3) return json({ error: "Please write a message." }, 400);
    if (!email && !phone) return json({ error: "Please add an email or a phone number so we can reply." }, 400);
    if (email && !EMAIL_RE.test(email)) return json({ error: "Invalid email address." }, 400);

    const language = ["ar", "en", "id"].includes(body.language) ? body.language : "en";
    const userId = typeof body.user_id === "string" && /^[0-9a-f-]{36}$/i.test(body.user_id) ? body.user_id : null;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { error } = await supabase.from("site_messages").insert({
      name,
      email,
      phone,
      message,
      page_path: str(body.page_path, 200),
      cta: str(body.cta, 60),
      language,
      user_id: userId,
    });
    if (error) {
      console.error("site_messages insert error:", error.message);
      return json({ error: "Failed to send. Please try again." }, 500);
    }

    // Light the bell on the admin dashboard. A failure here must not fail the
    // visitor's send: the message itself is already saved.
    const who = name || email || phone;
    const { error: nErr } = await supabase.from("admin_notifications").insert({
      message: `New message from ${who}: ${message.slice(0, 120)}`,
      type: "site_message",
      category: "update",
    });
    if (nErr) console.error("admin_notifications insert error:", nErr.message);

    return json({ success: true });
  } catch (err) {
    console.error("submit-message error:", err);
    return json({ error: "An unexpected error occurred." }, 500);
  }
});
