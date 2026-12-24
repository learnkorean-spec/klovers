import { open, shot } from "./lib.mjs";
const MS = ["hello","consonants","vowels","letterRace","hubWalk","shopping","tour","cafe","culture","seoul","newFriends","alley","namsan"];
const { browser, page, errors } = await open({ lang: "ar", save: { key: "klovers-world-state", value: JSON.stringify({ welcomed: true, tutorialDone: true, hatchSeen: true, missionsDone: MS, met: ["friend","minsu"], memories: ["warmth"], words: ["물"] }) } });
await page.getByRole("button",{name:/^(رفض|Decline)$/}).click().catch(()=>{});
await page.waitForTimeout(4000);
await page.evaluate(() => window.__kloversWorld.place(0, -5.3));
await page.waitForTimeout(4000);
let tried = new Set(), last = "";
for (let n = 0; n < 60; n++) {
  const d = page.locator("[role=dialog]").last();
  if (!(await d.count())) break;
  const head = (await d.innerText()).split("\n").slice(0,3).join(" ");
  if (head !== last) { console.log("at:", head); last = head; tried = new Set(); }
  const btns = await d.locator("button:visible:not([disabled])").all();
  let pick = null, label = "";
  const named = [];
  for (const b of btns) named.push([b, ((await b.innerText()).trim())]);
  const next = named.find(([,t]) => /التالي|متابعة|اذهب|إليهم|احفظ|انتهى|Next/.test(t));
  if (next) [pick,label] = next;
  else { const c = named.find(([,t]) => t && !tried.has(t) && !/إغلاق|استمع|اسمع|🔊/.test(t)); if (c) [pick,label]=c; }
  if (!pick) { await shot(page, "end-stuck"); console.log("stuck", named.map(x=>x[1])); break; }
  tried.add(label);
  await pick.click().catch(()=>{});
  await page.waitForTimeout(1200);
}
await page.waitForTimeout(3000); await shot(page, "end-final");
console.log(await page.evaluate(() => JSON.parse(localStorage.getItem("klovers-world-state")).gathered), errors.slice(0,5));
await browser.close();
