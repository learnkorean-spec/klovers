import { open } from "./lib.mjs";
import { writeFileSync } from "node:fs";
// usage: node closeup.mjs name fromX fromY fromZ toX toY toZ [fov] [room]
const [name, fx, fy, fz, tx, ty, tz, fov = "35", room] = process.argv.slice(2);
const { browser, page, errors } = await open({ view: "behind" });
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) { const b = page.getByRole("button", { name: n }); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(2000);
if (room && room !== "courtyard") { await page.evaluate((r) => window.__kloversWorld.goto(r), room); await page.waitForTimeout(10000); }
const dataUrl = await page.evaluate(
  ([from, to, f]) => window.__kloversWorld.portrait(from, to, f),
  [[+fx, +fy, +fz], [+tx, +ty, +tz], +fov]
);
const b64 = dataUrl.split(",")[1];
writeFileSync(`/tmp/shots/close-${name}.png`, Buffer.from(b64, "base64"));
console.log(name, "saved", errors.slice(0, 5));
await browser.close();
