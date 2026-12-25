import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-proxy-server"] });
const ctx = await browser.newContext({ viewport: { width: 800, height: 600 } });
const user = { id: "00000000-0000-0000-0000-000000000001", aud: "authenticated", role: "authenticated", email: "test@example.com", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
await ctx.route("http://fake.supabase.local/**", (r) => {
  const u = r.request().url();
  const json = (b, headers = {}) => r.fulfill({ status: 200, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-expose-headers": "content-range", ...headers }, contentType: "application/json", body: JSON.stringify(b) });
  if (r.request().method() === "OPTIONS") return json({});
  if (u.includes("/profiles")) return json({ level: "l6", course_level_key: "l6" });
  if (u.includes("vocabulary_review_history")) return json([], { "content-range": "0-0/12" });
  if (u.includes("/auth/v1/user")) return json(user);
  return json(u.includes("/rest/") ? [] : {});
});
await ctx.addInitScript(([user]) => {
  localStorage.setItem("sb-fake-auth-token", JSON.stringify({ access_token: "x.y.z", refresh_token: "r", expires_at: 4102444800, expires_in: 999999, token_type: "bearer", user }));
  localStorage.setItem("klovers-world-view", "behind");
  localStorage.setItem("k-lovers-lang", "ar"); localStorage.setItem("kl_cluby_awake", "1"); localStorage.setItem("kl_egg_stage", "3");
  localStorage.setItem("klovers-world-avatar", "lina");
}, [user]);
const page = await ctx.newPage();
page.on("console", (m) => console.log("CONSOLE:", m.type(), m.text().slice(0, 200)));
page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));
await page.goto("http://127.0.0.1:5199/world?debug", { waitUntil: "domcontentloaded", timeout: 120000 });
await page.waitForFunction(() => window.__kloversWorld?.player, null, { timeout: 180000 });
await page.waitForTimeout(5000);
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) { const b = page.getByRole("button", { name: n }); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(3000);
await browser.close();
