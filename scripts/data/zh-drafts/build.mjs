import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
const R = "/home/claude/klovers";
const { extractFaqEntries } = await import(R + "/scripts/lib/faq-parser.mjs");
const live = JSON.parse(readFileSync(R + "/scripts/data/blog-articles-zh.json", "utf8"));
const title = new Map(live.map((a) => [a.slug, a.title]));
const out = [];
for (const f of readdirSync(".").filter((f) => /^batch\d+\.md$/.test(f)).sort())
  for (const part of readFileSync(f, "utf8").split(/^@@@ /m).slice(1)) {
    const [head, t, d, k, ...rest] = part.split("\n");
    const [slug, type, hero, alt] = head.split(" | ");
    const body = rest.join("\n"); const i = body.lastIndexOf("\nL: ");
    title.set(slug, t.slice(3));
    out.push({ slug, title: t.slice(3), description: d.slice(3), keywords: k.slice(3).split(","), article_type: type, hero_image: hero, hero_alt: alt, content: body.slice(0, i).trim(), links: body.slice(i + 4).trim().split(", ") });
  }
let bad = 0; const err = (s, m) => { bad++; console.log("✗", s, m); };
for (const a of out) {
  for (const l of a.links) if (!title.has(l)) err(a.slug, "missing link " + l);
  a.content += "\n\n## 延伸阅读\n\n" + a.links.map((l) => `- [${title.get(l)}](/blog/${l})`).join("\n"); delete a.links;
  if (extractFaqEntries(a.content).length !== 3) err(a.slug, "faq " + extractFaqEntries(a.content).length);
  if (!a.content.startsWith("**简单回答**：")) err(a.slug, "lead");
  if (/[—–]/.test(a.content + a.title + a.description)) err(a.slug, "dash");
  if (!existsSync(`${R}/public${a.hero_image}`)) err(a.slug, "hero " + a.hero_image);
  if (live.some((x) => x.slug === a.slug)) err(a.slug, "already live");
  if ([...a.title].length > 40) err(a.slug, "title " + [...a.title].length);
  if ([...a.description].length > 90) err(a.slug, "desc " + [...a.description].length);
  for (const t of a.content.split("\n\n").filter((b) => b.startsWith("|"))) { const n = t.split("\n").map((r) => r.split("|").length); if (new Set(n).size > 1) err(a.slug, "table " + t.slice(0, 40)); }
  if (/[àáéíóúĀ-ſ]/.test(a.content)) err(a.slug, "latin");
  console.log(a.slug, [...a.content].length);
}
console.log(out.length, "drafts,", bad, "problems; keys of live:", Object.keys(live[0]).join());
writeFileSync("drafts.json", JSON.stringify(out, null, 1) + "\n");
