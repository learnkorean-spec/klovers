import { open, shot } from "./lib.mjs";
const save = { key: "klovers-world-state", value: JSON.stringify({ welcomed: true, tutorialDone: true, words: ["물","밥","책","커피","지하철","한복"] }) };
for (const [n, w, h, t] of [["pc", 1280, 720, false], ["ph", 390, 844, true]]) {
  const { browser, page, errors } = await open({ save, w, h, touch: t });
  for (const x of [/^(رفض|Decline)$/]) { const b = page.getByRole("button",{name:x}); if (await b.count()) await b.first().click(); }
  await page.waitForTimeout(1500);
  await shot(page, `al-${n}-hud`);
  await page.getByRole("button",{name:/كلماتي/}).click(); await page.waitForTimeout(1500);
  await shot(page, `al-${n}-open`);
  await page.getByRole("button",{name:/جولة الاستماع/}).click(); await page.waitForTimeout(800);
  const choice = page.locator('[role=dialog] .grid button').first(); await choice.click(); await page.waitForTimeout(800);
  await shot(page, `al-${n}-quiz`); await page.getByRole('button',{name:'العودة إلى الألبوم'}).click(); await page.waitForTimeout(500); await shot(page, `al-${n}-back`);
  console.log(errors.slice(0,5));
  await browser.close();
}
