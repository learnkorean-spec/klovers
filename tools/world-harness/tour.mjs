import { open, shot } from "./lib.mjs";
const prefix = process.argv[2] || "a";
const { browser, page, errors } = await open({ view: process.argv[3] || "behind" });
for (const n of ["رفض","Decline"]) { const b = page.getByRole("button",{name:n}); if (await b.count()) await b.first().click(); }
for (const n of [/لنبدأ|Let.s go/]) { const b = page.getByRole("button",{name:n}); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(3000);
await shot(page, `${prefix}-courtyard`);
const rooms = ["hangul-village","hub","klovers-house","vocabulary-market","conversation-cafe","culture-street","seoul-journey","seoul-market","seoul-namsan","memory-garden"];
for (const r of rooms) {
  const ok = await page.evaluate((r) => window.__kloversWorld.goto(r), r);
  await page.waitForFunction((r) => window.__kloversWorld.room() === r, r, { timeout: 60000 }).catch(()=>{});
  await page.waitForTimeout(9000);
  await shot(page, `${prefix}-${r}`);
  console.log(r, ok, JSON.stringify(await page.evaluate(() => window.__kloversWorld.stats())));
}
console.log(errors.slice(0, 8));
await browser.close();
