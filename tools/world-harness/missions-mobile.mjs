// Same playthrough as missions.mjs, at a phone's screen size (and touch
// enabled), per Re's round-4 instruction: "play all the missions at mobile
// screen size and fix whatever appears." Kept as its own file rather than a
// flag on missions.mjs so a normal desktop run is never accidentally run at
// phone size.
import { open, shot } from "./lib.mjs";
const only = process.argv.slice(2);
const { browser, page, errors } = await open({
  w: 390,
  h: 844,
  touch: true,
  save: { key: "klovers-world-state", value: JSON.stringify({ welcomed: true, tutorialDone: true }) },
});
await page.getByRole("button", { name: /^(رفض|Decline)$/ }).click().catch(() => {});
const data = await page.evaluate(async () => {
  const a = await import("/src/game/config/interactions.ts"), b = await import("/src/game/config/missions.ts");
  return { it: a.INTERACTABLES.map((i) => ({ id: i.id, room: i.room, x: i.x, z: i.z, kind: i.kind })), missions: b.MISSIONS };
});
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("klovers-world-state")));
const card = () => page.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog]")].pop(); return d ? d.innerText.slice(0, 300) : null; });
const goRoom = async (r) => {
  if ((await page.evaluate(() => window.__kloversWorld.room())) === r) return;
  await page.evaluate((r) => window.__kloversWorld.goto(r), r);
  await page.waitForFunction((r) => window.__kloversWorld.room() === r, r, { timeout: 90000 });
  await page.waitForTimeout(3000);
};
const PAY = "دفع";
// The touch interact button (WorldHud.tsx) renders aria-label={prompt} — one
// of these exact verbs, never a sentence — and fires only on onPointerDown
// (not onClick, "so a tap is never lost to a re-render"), so a Playwright
// .tap()/.click() that waits on the usual actionability checks can time out
// against the constantly-repainting 3D canvas behind it. Dispatching the
// pointerdown event directly sidesteps that, and matching the exact verb
// (not a loose text search) avoids catching an unrelated waypoint-marker
// button whose hidden text happens to contain one of these words too.
const VERBS = ["فحص", "تحدّث", "تعلّم", "دخول", "مساعدة", "قراءة", "تسوّق", "طلب", "مراجعة"];
const VERB_RE = new RegExp(`^(${VERBS.join("|")})$`);
const report = {};
for (const m of data.missions.filter((m) => !only.length || only.includes(m.id))) {
  const t0 = Date.now();
  await page.getByRole("button", { name: "المهام", exact: true }).click({ force: true }).catch(() => {});
  await page.waitForTimeout(600);
  const title = await page.evaluate(async (id) => (await import("/src/game/config/copy.ts")).WORLD_COPY.ar.missions[id].title, m.id);
  const row = page.locator("[role=dialog] button, [role=dialog] li").filter({ hasText: title }).first();
  const startBtn = page.locator("[role=dialog] li, [role=dialog] div").filter({ hasText: title }).filter({ has: page.locator("button") }).last().locator("button").first();
  await startBtn.click({ timeout: 8000, force: true }).catch(() => row.click({ timeout: 8000, force: true }).catch(() => {}));
  await page.waitForTimeout(600);
  let st = await state();
  if (st.mission?.id !== m.id) {
    report[m.id] = "could not start: " + (await card());
    await shot(page, `mobile-fail-start-${m.id}`);
    await page.keyboard.press("Escape").catch(() => {});
    continue;
  }
  const problems = [];
  for (const step of m.steps) {
    console.log("  step", step, new Date().toISOString().slice(11, 19));
    const it = data.it.find((i) => i.id === step);
    await goRoom(it.room);
    const done = async () => { const s = await state(); return s.missionsDone.includes(m.id) || s.mission?.done.includes(step); };
    let ok = false;
    for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      await page.evaluate(([x, z]) => window.__kloversWorld.place(x, z), [it.x + dx, it.z + dz]);
      await page.waitForTimeout(900);
      // A one-time, dismissible "landscape is better" tip (WorldHud.tsx's
      // landscapeTip, gated on isTouch && portrait, cleared for the rest of
      // the session once closed) can sit over the HUD on first touch+portrait
      // load — close it before anything else. It's a plain onClick button,
      // so a dispatched click (not a Playwright .tap(), which can stall
      // against the constantly-repainting 3D canvas waiting on actionability
      // checks) reaches it reliably.
      const tipOk = page.getByRole("button", { name: "حسنًا", exact: true });
      if (await tipOk.count()) await tipOk.first().dispatchEvent("click").catch(() => {});
      // At phone size, with touch, the interact prompt must be reachable by
      // touch, not just the "E" key — try both, so this catches a touch-only
      // regression the keyboard path would hide. The button fires only on
      // onPointerDown (WorldHud.tsx: "a tap is never lost to a re-render"),
      // so dispatch that event directly rather than a Playwright tap, which
      // can time out against the same repainting-canvas issue as the tip
      // button above. Match the prompt's exact verb text, not a loose
      // substring search, which can otherwise catch an unrelated waypoint
      // marker whose hidden label happens to contain one of these words.
      const prompt = page.getByRole("button", { name: VERB_RE, exact: true }).first();
      if (await prompt.count()) await prompt.dispatchEvent("pointerdown", { pointerId: 1, bubbles: true }).catch(() => {});
      else await page.keyboard.press("KeyE");
      await page.waitForTimeout(700);
      if ((await done()) || (await card())) break;
    }
    let tried = new Set();
    let sameLabelStreak = 0, lastLabel = null;
    for (let n = 0; n < 40 && !(ok = await done()); n++) {
      const d = page.locator("[role=dialog]").last();
      if (!(await d.count())) break;
      const btns = await d.locator("button:visible:not([disabled])").all();
      let pick = null, label = "", offscreen = false;
      for (const b of btns) {
        const t = ((await b.innerText().catch(() => "")) || (await b.getAttribute("aria-label")) || "").trim();
        // استماع ("listening") is a harmless no-op helper button on a
        // chat/say card (the real reply options sit beside it, so skipping
        // it there just costs one wasted iteration). But a plain vocabulary
        // "learn" card has no reply options at all: its only two buttons
        // are استماع (step 1) and ترديد (step 2), and the step never
        // completes until both are pressed in order — excluding استماع
        // left mobile learn-card steps stuck retapping ترديد forever
        // (found on letterRace's learn-o/learn-mieum). So it is tried like
        // any other button here, not excluded.
        // تعلّم الأبجدية كاملة / البدء بالهانغول / متابعة التعلّم are real,
        // intentional marketing CTAs (letter/egg/locked cards' onGo(...) in
        // InteractionCard.tsx) that navigate clean out of the game to the
        // marketing site (e.g. /hangul-starter) — not a reply or a progress
        // action. Picking one here (as this script once did on letterRace's
        // letter-giyeok step) leaves window.__kloversWorld undefined and
        // silently fails every mission attempted afterward, so these are
        // treated the same as the always-present "close" buttons: excluded.
        if (/إغلاق|العودة|Close|🔊|اسمع|ميكروفون|سجّل|انطق|قلها|تعلّم الأبجدية كاملة|البدء بالهانغول|متابعة التعلّم/.test(t)) continue;
        if (!tried.has(t)) { pick = b; label = t; break; }
        pick ??= b; label ||= t;
      }
      const payBtn = d.locator("button:visible:not([disabled])").filter({ hasText: PAY });
      const notes = d.locator("button:visible:not([disabled])").filter({ hasText: "₩" });
      if (await notes.count()) { pick = notes.last(); label = "NOTE"; }
      else if (await payBtn.count()) { pick = payBtn.first(); label = "PAY"; }
      if (!pick) break;
      // A button that overflows the dialog or the viewport at this width is
      // exactly the kind of mobile-layout bug this run is for — flag it.
      const box = await pick.boundingBox().catch(() => null);
      if (box && (box.x < 0 || box.y < 0 || box.x + box.width > 390 || box.y + box.height > 844)) {
        offscreen = true;
        problems.push({ step, offscreenButton: label.slice(0, 40), box });
      }
      if (label === lastLabel) { if (++sameLabelStreak >= 5) break; } else { sameLabelStreak = 0; lastLabel = label; }
      tried.add(label);
      console.log("    tap", JSON.stringify(label.slice(0, 40)), offscreen ? "(OFFSCREEN)" : "");
      if (tried.size > 25) break;
      await pick.tap({ timeout: 4000, force: true }).catch(() => pick.click({ timeout: 4000, force: true }).catch(() => {}));
      await page.waitForTimeout(500);
      if (/التالي|متابعة|ردّ|ادفع/.test(label)) tried = new Set();
    }
    ok = await done();
    if (!ok) { problems.push({ step, card: await card() }); await shot(page, `mobile-fail-${m.id}-${step}`); }
    for (let k = 0; k < 3 && (await card()); k++) {
      const c = page.locator("[role=dialog]").last().getByRole("button", { name: /إغلاق|Close|تم|حسنًا|العودة إلى/ });
      if (await c.count()) await c.last().tap().catch(() => {});
      else await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
    }
  }
  st = await state();
  report[m.id] = { done: st.missionsDone.includes(m.id), secs: Math.round((Date.now() - t0) / 1000), problems };
  console.log(m.id, JSON.stringify(report[m.id]));
}
console.log(errors.slice(0, 8));
await browser.close();
