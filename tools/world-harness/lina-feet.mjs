import { open } from "./lib.mjs";
import { writeFileSync } from "node:fs";
// usage: node lina-feet.mjs <tag>
const [tag = "before"] = process.argv.slice(2);
const { browser, page, errors } = await open({ view: "behind", save: { key: "klovers-world-avatar", value: "lina" } });
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) { const b = page.getByRole("button", { name: n }); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(2500);
const p = await page.evaluate(() => window.__kloversWorld.player());
console.log("player", p);
const ahead = [Math.sin(p.yaw), 0, Math.cos(p.yaw)];
const shots = [
  { name: `feet-front-${tag}`, from: [p.x + ahead[0] * 0.8, 0.85, p.z + ahead[2] * 0.8], to: [p.x, 0.05, p.z], fov: 25 },
  { name: `feet-side-${tag}`, from: [p.x + 0.9, 0.5, p.z + 0.1], to: [p.x, 0.05, p.z], fov: 25 },
];
for (const s of shots) {
  const dataUrl = await page.evaluate(([f, t, fv]) => window.__kloversWorld.portrait(f, t, fv), [s.from, s.to, s.fov]);
  const b64 = dataUrl.split(",")[1];
  writeFileSync(`/tmp/shots/${s.name}.png`, Buffer.from(b64, "base64"));
  console.log("saved", s.name);
}
console.log("errors", errors.slice(0, 5));
await browser.close();
