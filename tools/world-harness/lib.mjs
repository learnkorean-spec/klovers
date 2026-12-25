import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
mkdirSync("/tmp/shots", { recursive: true });
export async function open({ w = 1280, h = 720, touch = false, level = "l6", lang = "ar", view = "behind", q = "debug", save } = {}) {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-proxy-server"] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch });
  const user = { id: "00000000-0000-0000-0000-000000000001", aud: "authenticated", role: "authenticated", email: "test@example.com", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  await ctx.route("http://fake.supabase.local/**", (r) => {
    const u = r.request().url();
    const json = (b, headers = {}) => r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-expose-headers": "content-range", ...headers }, contentType: "application/json", body: JSON.stringify(b) });
    if (r.request().method() === "OPTIONS") return json({});
    if (u.includes("/profiles")) return json({ level, course_level_key: level });
    if (u.includes("vocabulary_review_history")) return json([], { "content-range": "0-0/12" });
    if (u.includes("/auth/v1/user")) return json(user);
    return json(u.includes("/rest/") ? [] : {});
  });
  await ctx.route(/googletagmanager|google-analytics|facebook|clarity|tiktok/, (r) => r.abort());
  await ctx.addInitScript(([user, lang, view, save]) => {
    performance.setResourceTimingBufferSize(5000);
    localStorage.setItem("sb-fake-auth-token", JSON.stringify({ access_token: "x.y.z", refresh_token: "r", expires_at: 4102444800, expires_in: 999999, token_type: "bearer", user }));
    localStorage.setItem("klovers-world-view", view);
    localStorage.setItem("k-lovers-lang", lang); localStorage.setItem("kl_cluby_awake", "1"); localStorage.setItem("kl_egg_stage", "3");
    if (save && !sessionStorage.getItem("seeded")) { localStorage.setItem(save.key, save.value); sessionStorage.setItem("seeded", "1"); }
  }, [user, lang, view, save ?? null]);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 300)));
  await page.goto(`http://127.0.0.1:5199/world?${q}`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForFunction(() => window.__kloversWorld?.player, null, { timeout: 180000 });
  await page.waitForTimeout(5000);
  return { browser, ctx, page, errors };
}
export const shot = (page, name) => page.screenshot({ path: `/tmp/shots/${name}.jpg`, type: "jpeg", quality: 80, timeout: 120000 });
