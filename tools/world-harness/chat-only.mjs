// Isolates one friend's whole conversation (all turns, not just one quiz
// click): seeds the newFriends mission with every other step already done,
// walks to the named friend, and answers every turn the way missions.mjs
// does, reporting whether `chat-<id>` ends up marked done. For spot-checking
// one friend's new fourth turn without replaying the whole mission (which a
// pre-existing harness flake elsewhere in the sequence can derail — see the
// project doc's round-2/3 notes on the dialog-vs-repainting-3D-scene race).
import { open, shot } from "./lib.mjs";

const friend = process.argv[2] || "hana";
const stepId = `chat-${friend}`;
const seedValue = JSON.stringify({ welcomed: true, tutorialDone: true });
const { browser, page, errors } = await open({ save: { key: "klovers-world-state", value: seedValue } });
await page.getByRole("button", { name: /^(رفض|Decline)$/ }).click().catch(() => {});

const data = await page.evaluate(async () => {
  const a = await import("/src/game/config/interactions.ts");
  const b = await import("/src/game/config/missions.ts");
  const m = b.MISSIONS.find((x) => x.id === "newFriends");
  return { it: a.INTERACTABLES.map((i) => ({ id: i.id, room: i.room, x: i.x, z: i.z })), steps: m.steps };
});

await page.evaluate(([steps, target]) => {
  const done = steps.filter((s) => s !== target);
  const cur = JSON.parse(localStorage.getItem("klovers-world-state") || "{}");
  cur.mission = { id: "newFriends", done };
  cur.missionsDone = cur.missionsDone || [];
  localStorage.setItem("klovers-world-state", JSON.stringify(cur));
}, [data.steps, stepId]);
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__kloversWorld?.player, null, { timeout: 60000 });
await page.waitForTimeout(3000);
await page.getByRole("button", { name: /^(رفض|Decline)$/ }).click().catch(() => {});

const it = data.it.find((i) => i.id === stepId);
if ((await page.evaluate((r) => window.__kloversWorld.room(), it.room)) !== it.room) {
  await page.evaluate((r) => window.__kloversWorld.goto(r), it.room);
  await page.waitForFunction((r) => window.__kloversWorld.room() === r, it.room, { timeout: 60000 });
  await page.waitForTimeout(2500);
}
await page.evaluate(([x, z]) => window.__kloversWorld.place(x, z), [it.x, it.z]);
await page.waitForTimeout(1000);
await page.keyboard.press("KeyE");
await page.waitForTimeout(1200);

const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("klovers-world-state")));
const done = async () => (await state()).missionsDone.includes("newFriends") || (await state()).mission?.done.includes(stepId);
let tried = new Set();
let sameLabelStreak = 0, lastLabel = null;
let ok = false;
for (let n = 0; n < 40 && !(ok = await done()); n++) {
  const d = page.locator("[role=dialog]").last();
  if (!(await d.count())) break;
  const btns = await d.locator("button:visible:not([disabled])").all();
  let pick = null, label = "";
  for (const b of btns) {
    const t = ((await b.innerText().catch(() => "")) || (await b.getAttribute("aria-label")) || "").trim();
    if (/إغلاق|العودة|Close|🔊|اسمع|استمع|استماع|ميكروفون|سجّل|انطق|قلها/.test(t)) continue;
    if (!tried.has(t)) { pick = b; label = t; break; }
    pick ??= b; label ||= t;
  }
  if (!pick) break;
  if (label === lastLabel) { if (++sameLabelStreak >= 5) break; } else { sameLabelStreak = 0; lastLabel = label; }
  tried.add(label);
  console.log("click", JSON.stringify(label.slice(0, 40)));
  await pick.click({ timeout: 4000, force: true }).catch(() => {});
  await page.waitForTimeout(500);
  if (/التالي|متابعة|ردّ/.test(label)) tried = new Set();
}
ok = await done();
console.log(friend, "done:", ok);
if (!ok) await shot(page, `chat-only-${friend}-fail`);
console.log(errors.slice(0, 5));
await browser.close();
