/**
 * link-check.mjs
 *
 * Crawls the live site from its sitemap and follows every internal <a href>,
 * canonical and hreflang link found in the raw HTML (no JavaScript), without
 * following redirects. Prints every URL that does not answer 200, with the
 * pages that link to it, and exits non-zero if any are found.
 *
 *   node scripts/link-check.mjs [--base https://kloversegy.com]
 *
 * Expected non-200s are the sitemap-free app routes reached only through
 * nofollow links; anything else is a real broken link or a link that should
 * point at the redirect's destination instead. First run: 2026-12-20.
 */
const argv = process.argv.slice(2);
const BASE = argv.includes("--base") ? argv[argv.indexOf("--base") + 1] : "https://kloversegy.com";
const HOST = new URL(BASE).host;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36";
const LIMIT = 5000;
const isAsset = (u) => /\.(png|jpe?g|webp|svg|gif|ico|css|js|mp3|mp4|pdf|woff2?|json|txt|xml|avif)(\?|$)/i.test(u);

const res = new Map();
const from = new Map();
const queue = [];

function norm(href, base) {
  try {
    const u = new URL(href.replace(/&amp;/g, "&"), base);
    if (u.host !== HOST && u.host !== `www.${HOST}`) return null;
    u.hash = "";
    return u.toString();
  } catch {
    return null;
  }
}
function add(u, src) {
  if (!u) return;
  if (!from.has(u)) from.set(u, new Set());
  from.get(u).add(src);
  if (res.has(u) || queue.includes(u)) return;
  if (res.size + queue.length < LIMIT) queue.push(u);
}

async function visit(u) {
  let r;
  for (let t = 0; t < 3 && !r; t++) {
    try {
      r = await fetch(u, { redirect: "manual", headers: { "user-agent": UA } });
    } catch {
      await new Promise((s) => setTimeout(s, 1000));
    }
  }
  if (!r) return res.set(u, { status: "ERR" });
  const rec = { status: r.status, location: r.headers.get("location") };
  res.set(u, rec);
  if (r.status !== 200 || isAsset(u) || !(r.headers.get("content-type") || "").includes("html")) {
    await r.body?.cancel().catch(() => {});
    return;
  }
  const html = await r.text();
  for (const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/gi)) add(norm(m[1], u), u);
  for (const m of html.matchAll(/<link[^>]+rel="(?:canonical|alternate)"[^>]*href="([^"]+)"/gi)) add(norm(m[1], u), `${u} [head]`);
}

const sitemap = await (await fetch(`${BASE}/sitemap.xml`, { headers: { "user-agent": UA } })).text();
for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) add(m[1].trim(), "sitemap");
for (const m of sitemap.matchAll(/hreflang="[^"]+"\s+href="([^"]+)"/g)) add(m[1], "sitemap hreflang");

while (queue.length) {
  const batch = queue.splice(0, 10);
  for (const u of batch) res.set(u, { status: "pending" });
  await Promise.all(batch.map(visit));
}

const bad = [...res].filter(([, r]) => r.status !== 200);
console.log(`checked ${res.size} URLs, ${bad.length} not 200`);
for (const [u, r] of bad) {
  console.log(`${r.status} ${u}${r.location ? ` -> ${r.location}` : ""}`);
  console.log(`    linked from: ${[...from.get(u)].slice(0, 5).join(", ")}`);
}
process.exit(bad.length ? 1 : 0);
