import { open, shot } from "./lib.mjs";
// usage: node look.mjs prefix room view [w h touch]
const [prefix, room, view = "behind", w = 1280, h = 720, touch = ""] = process.argv.slice(2);
const { browser, page, errors } = await open({ view, w: +w, h: +h, touch: !!touch });
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) { const b = page.getByRole("button",{name:n}); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(2000);
if (room !== "courtyard") { await page.evaluate((r) => window.__kloversWorld.goto(r), room); await page.waitForTimeout(10000); }
await shot(page, `${prefix}-${room}`);
console.log(errors.slice(0, 5));
await browser.close();
