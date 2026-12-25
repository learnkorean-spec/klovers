import { open } from "./lib.mjs";
import { writeFileSync } from "node:fs";
// usage: node closeup-player.mjs name part(face|feet) [room]
const [name, part = "face", room] = process.argv.slice(2);
const { browser, page, errors } = await open({ view: "behind" });
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) { const b = page.getByRole("button", { name: n }); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(2000);
if (room && room !== "courtyard") { await page.evaluate((r) => window.__kloversWorld.goto(r), room); await page.waitForTimeout(10000); }
const p = await page.evaluate(() => window.__kloversWorld.player());
console.log("player", p);
const ahead = [Math.sin(p.yaw), 0, Math.cos(p.yaw)];
let from, to, fov;
if (part === "feet") {
  from = [p.x + ahead[0] * 0.9, 1.0, p.z + ahead[2] * 0.9];
  to = [p.x, 0.1, p.z];
  fov = 30;
} else {
  from = [p.x + ahead[0] * 1.1, 1.9, p.z + ahead[2] * 1.1];
  to = [p.x, 1.55, p.z];
  fov = 25;
}
const dataUrl = await page.evaluate(([f, t, fv]) => window.__kloversWorld.portrait(f, t, fv), [from, to, fov]);
const b64 = dataUrl.split(",")[1];
writeFileSync(`/tmp/shots/close-${name}.png`, Buffer.from(b64, "base64"));
console.log(name, "saved", errors.slice(0, 5));
await browser.close();
