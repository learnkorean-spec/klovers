// Isolates one quiz click: starts a mission with every step but the quiz
// already marked done, walks to the quiz, presses E, clicks the single
// correct answer ONCE with a precise locator, and reports whether the
// mission state actually flips to done — no retry loop, no guessing.
import { open, shot } from "./lib.mjs";

const missionId = process.argv[2] || "shopping";
const stepId = process.argv[3] || "quiz-ppang";
const answerText = process.argv[4] || "خبز";

const seedValue = JSON.stringify({ welcomed: true, tutorialDone: true });
const { browser, page, errors } = await open({ save: { key: "klovers-world-state", value: seedValue } });
await page.getByRole("button", { name: /^(رفض|Decline)$/ }).click().catch(() => {});

const data = await page.evaluate(async (mid) => {
  const a = await import("/src/game/config/interactions.ts");
  const b = await import("/src/game/config/missions.ts");
  const m = b.MISSIONS.find((x) => x.id === mid);
  const other = m.steps.filter((s) => s !== mid);
  return { it: a.INTERACTABLES.map((i) => ({ id: i.id, room: i.room, x: i.x, z: i.z })), steps: m.steps };
}, missionId);

// Seed: this mission already active, every step except the target one done.
await page.evaluate(([mid, steps, target]) => {
  const done = steps.filter((s) => s !== target);
  const cur = JSON.parse(localStorage.getItem("klovers-world-state") || "{}");
  cur.mission = { id: mid, done };
  cur.missionsDone = cur.missionsDone || [];
  localStorage.setItem("klovers-world-state", JSON.stringify(cur));
}, [missionId, data.steps, stepId]);
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForFunction(() => window.__kloversWorld?.player, null, { timeout: 60000 });
await page.waitForTimeout(3000);
await page.getByRole("button", { name: /^(رفض|Decline)$/ }).click().catch(() => {});

const it = data.it.find((i) => i.id === stepId);
if (await page.evaluate((r) => window.__kloversWorld.room(), it.room) !== it.room) {
  await page.evaluate((r) => window.__kloversWorld.goto(r), it.room);
  await page.waitForFunction((r) => window.__kloversWorld.room() === r, it.room, { timeout: 60000 });
  await page.waitForTimeout(2500);
}
await page.evaluate(([x, z]) => window.__kloversWorld.place(x, z), [it.x, it.z]);
await page.waitForTimeout(1000);
await page.keyboard.press("KeyE");
await page.waitForTimeout(1200);
await shot(page, "isolate-before");

const before = await page.evaluate(() => JSON.parse(localStorage.getItem("klovers-world-state")));
console.log("before:", JSON.stringify(before.mission));

const btn = page.locator('[role=dialog]').last().getByRole("button", { name: answerText, exact: true });
console.log("answer button count:", await btn.count());
const box = await btn.boundingBox();
console.log("button box:", JSON.stringify(box));
const topEl = await page.evaluate(([x, y]) => {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { tag: el.tagName, cls: (el.className || "").toString().slice(0, 120), text: (el.textContent || "").slice(0, 40), rect: { x: r.x, y: r.y, w: r.width, h: r.height }, zIndex: getComputedStyle(el).zIndex, pointerEvents: getComputedStyle(el).pointerEvents };
}, [box.x + box.width / 2, box.y + box.height / 2]);
console.log("element at button center:", JSON.stringify(topEl));
await btn.click({ timeout: 5000, force: true }).catch((e) => console.log("force click error:", e.message.slice(0, 200)));
await page.waitForTimeout(1500);
await shot(page, "isolate-after-click");

const after = await page.evaluate(() => JSON.parse(localStorage.getItem("klovers-world-state")));
console.log("after:", JSON.stringify(after.mission), "missionsDone:", JSON.stringify(after.missionsDone));

// Was the button actually disabled post-click (proof the click landed)?
const stillEnabled = await page.locator('[role=dialog]').last().getByRole("button", { name: answerText, exact: true }).isEnabled().catch(() => null);
console.log("answer button still enabled after click:", stillEnabled);

console.log("errors:", errors.slice(0, 10));
await browser.close();
