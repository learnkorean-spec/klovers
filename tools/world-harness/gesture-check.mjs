import { open, shot } from "./lib.mjs";
const { browser, page, errors } = await open({ view: "behind" });
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) { const b = page.getByRole("button", { name: n }); if (await b.count()) await b.first().click(); }
await page.waitForTimeout(1500);
// Walk the player right up to the Friend spot (FRIEND_SPOT {x:2.9,z:0.5}) so the friend greets/talks.
await page.evaluate(() => window.__kloversWorld.place(2.0, 1.0));
await page.waitForTimeout(6000); // long enough for the wave to finish and "talk" to take over
await shot(page, "gesture-courtyard-friend");
const dataUrl = await page.evaluate(() => window.__kloversWorld.portrait([2.0, 1.5, -0.6], [2.9, 1.3, 0.5], 40));
const { writeFileSync } = await import("node:fs");
writeFileSync("/tmp/shots/gesture-friend-portrait.png", Buffer.from(dataUrl.split(",")[1], "base64"));
console.log(errors.slice(0, 5));
await browser.close();
