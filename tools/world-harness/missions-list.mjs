// Opens the missions list and screenshots it, and then one lengthened
// mission's own detail view, to check the longer step lists fit the UI.
import { open, shot } from "./lib.mjs";
const { browser, page } = await open();
for (const n of [/^(رفض|Decline)$/, /لنبدأ|Let.s go/]) {
  const b = page.getByRole("button", { name: n });
  if (await b.count()) await b.first().click();
}
await page.waitForTimeout(500);
await shot(page, "missions-debug-before");
await page.getByRole("button", { name: "المهام", exact: true }).click({ force: true, timeout: 10000 });
await page.waitForTimeout(800);
await shot(page, "missions-list");
const title = await page.evaluate(async () => (await import("/src/game/config/copy.ts")).WORLD_COPY.ar.missions.consonants.title);
await page.locator('[role=dialog] button, [role=dialog] li').filter({ hasText: title }).first().click({ force: true }).catch(() => {});
await page.waitForTimeout(800);
await shot(page, "missions-detail-consonants");
await browser.close();
