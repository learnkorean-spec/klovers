import { open, shot } from "./lib.mjs";
// usage: node check-steps.mjs id1 id2 ... (any room; jumps to each step's own room)
const ids = process.argv.slice(2);
const { browser, page, errors } = await open({ save: { key: "klovers-world-state", value: JSON.stringify({ welcomed: true, tutorialDone: true }) } });
await page.getByRole("button", { name: /^(رفض|Decline)$/ }).click().catch(() => {});
await page.waitForTimeout(1500);
const it = await page.evaluate(async () => (await import("/src/game/config/interactions.ts")).INTERACTABLES.map((i) => ({ id: i.id, room: i.room, x: i.x, z: i.z })));
const byId = Object.fromEntries(it.map((i) => [i.id, i]));
const goRoom = async (r) => {
  if (await page.evaluate(() => window.__kloversWorld.room()) === r) return;
  await page.evaluate((r) => window.__kloversWorld.goto(r), r);
  await page.waitForFunction((r) => window.__kloversWorld.room() === r, r, { timeout: 90000 });
  await page.waitForTimeout(3000);
};
const card = () => page.evaluate(() => { const d = [...document.querySelectorAll('[role=dialog]')].pop(); return d ? d.innerText.slice(0, 200) : null; });
for (const id of ids) {
  const i = byId[id];
  if (!i) { console.log(id, "NOT FOUND in INTERACTABLES"); continue; }
  await goRoom(i.room);
  let opened = false;
  for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]]) {
    await page.evaluate(([x, z]) => window.__kloversWorld.place(x, z), [i.x + dx, i.z + dz]);
    await page.waitForTimeout(700);
    await page.keyboard.press("KeyE");
    await page.waitForTimeout(600);
    const c = await card();
    if (c) { opened = true; console.log(id, "OPENED:", c); break; }
  }
  if (!opened) console.log(id, "FAILED to open any card");
  await shot(page, `step-${id}`);
  for (let k = 0; k < 3 && (await card()); k++) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
}
console.log("errors:", errors.slice(0, 5));
await browser.close();
