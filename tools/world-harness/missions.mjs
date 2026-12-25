import { open, shot } from "./lib.mjs";
const only = process.argv.slice(2);
const { browser, page, errors } = await open({ save: { key: "klovers-world-state", value: JSON.stringify({ welcomed: true, tutorialDone: true }) } });
await page.getByRole("button",{name:/^(رفض|Decline)$/}).click().catch(()=>{});
const data = await page.evaluate(async () => {
  const a = await import("/src/game/config/interactions.ts"), b = await import("/src/game/config/missions.ts");
  return { it: a.INTERACTABLES.map(i=>({id:i.id,room:i.room,x:i.x,z:i.z,kind:i.kind})), missions: b.MISSIONS };
});
const state = () => page.evaluate(() => JSON.parse(localStorage.getItem("klovers-world-state")));
const card = () => page.evaluate(() => { const d=[...document.querySelectorAll('[role=dialog]')].pop(); return d ? d.innerText.slice(0,300) : null; });
const goRoom = async (r) => {
  if (await page.evaluate(() => window.__kloversWorld.room()) === r) return;
  await page.evaluate((r) => window.__kloversWorld.goto(r), r);
  await page.waitForFunction((r) => window.__kloversWorld.room() === r, r, { timeout: 90000 });
  await page.waitForTimeout(3000);
};
// Closes whatever dialog is open, and — unlike a flat sleep after the click —
// tries to confirm it's gone before returning (round 6, 25 Dec 2026).
// KNOWN REMAINING FLAKE, not fully root-caused: hello's say-auntie → the
// NEXT step (say-vendor) intermittently opens the neighbour's SECOND chat
// instead of say-vendor's own one-line بائع العربة bubble — confirmed via
// isolated testing that say-vendor's own interactable, position and
// markStep wiring are all correct in isolation (it opens instantly and
// correctly every time when driven by hand, outside this script's own
// per-mission loop). Two different fixes were tried here: (1) a pre-step
// closeAnyDialog() to guarantee no leftover card survives into the next
// step, and (2) replacing the old flat 400ms post-click sleep with an
// actual `waitFor({state:"hidden"})` plus a longer fixed settle, on the
// theory that the card's own CSS (motion-safe:animate-in / fade-in on
// open implies a matching close transition) keeps the old node matching
// `[role=dialog]` for a stretch after تم is clicked. Neither fully
// eliminated it: one run with extra debug logging (and so extra awaited
// round-trips right at the boundary) happened to pass cleanly, but a
// clean re-run with the exact same timing budget failed again the same
// way, which points to this being a genuine intermittent race rather than
// a fixed, over-short delay — ruled out `note()`'s "new friend met!" toast
// as the culprit (FoundToast renders role="status", not "dialog", so it
// can't be what `.last()` picks up). Given two different approaches both
// fell short of a full fix, and this is a test-harness-only quirk (not a
// real player-facing bug — the underlying game logic is confirmed
// correct), it's left here as a known flake rather than chased further
// this round: if a mission's report shows this exact "say-vendor"/"card":
// null problem, don't take it as a real regression — rerun that one
// mission on its own before concluding anything broke.
const closeAnyDialog = async () => {
  for (let k = 0; k < 4 && (await card()); k++) {
    const c = page.locator('[role=dialog]').last().getByRole("button", { name: /إغلاق|Close|تم|حسنًا|العودة إلى/ });
    if (await c.count()) await c.last().click().catch(()=>{});
    else await page.keyboard.press("Escape");
    await page.locator('[role=dialog]').last().waitFor({ state: "hidden", timeout: 1500 }).catch(()=>{});
    await page.waitForTimeout(600);
  }
};
const PAY = 'دفع';
const report = {};
for (const m of data.missions.filter(m => !only.length || only.includes(m.id))) {
  const t0 = Date.now();
  await page.getByRole("button",{name:"المهام",exact:true}).click({ force: true }).catch(()=>{});
  await page.waitForTimeout(600);
  const title = await page.evaluate(async (id) => (await import("/src/game/config/copy.ts")).WORLD_COPY.ar.missions[id].title, m.id);
  const row = page.locator('[role=dialog] button, [role=dialog] li').filter({ hasText: title }).first();
  const startBtn = page.locator('[role=dialog] li, [role=dialog] div').filter({ hasText: title }).filter({ has: page.locator("button") }).last().locator("button").first();
  // force: true throughout — see the note on the step-answer click below:
  // the ever-repainting 3D scene behind the dialog can make Playwright's
  // normal "wait for stable" actionability check stall indefinitely even
  // though the button itself is perfectly clickable.
  await startBtn.click({ timeout: 8000, force: true }).catch(() => row.click({ timeout: 8000, force: true }).catch(()=>{}));
  await page.waitForTimeout(600);
  let st = await state();
  if (st.mission?.id !== m.id) { report[m.id] = "could not start: " + (await card()); await page.keyboard.press("Escape").catch(()=>{}); continue; }
  const problems = [];
  for (const step of m.steps) {
    console.log("  step", step, new Date().toISOString().slice(11,19));
    // A leftover dialog from the PREVIOUS step (round 6, 25 Dec 2026): the
    // end-of-step close loop below usually clears the card, but on at
    // least one observed run (hello's say-auntie → say-vendor) something
    // left a card open across the step boundary — confirmed live: isolating
    // say-vendor on its own opens its real one-line بائع العربة bubble
    // instantly and correctly, yet in the full run the position-nudge loop
    // below found a dialog truthy on its very FIRST offset check (before
    // ever pressing E meaningfully near say-vendor's own spot) and latched
    // onto it, so everything that followed was clicking a STALE dialog
    // from the prior step, not say-vendor's own card — it never actually
    // ran, and the step was wrongly reported as a failed "problem". Rather
    // than chase why that one card survived the existing end-of-step close
    // loop, guarantee a clean slate before every step starts, the same way
    // it's (meant to be) guaranteed after every step ends. closeAnyDialog
    // also fixes the deeper timing race (see its own comment above).
    await closeAnyDialog();
    const it = data.it.find(i => i.id === step);
    await goRoom(it.room);
    const done = async () => { const s = await state(); return s.missionsDone.includes(m.id) || s.mission?.done.includes(step); };
    let ok = false;
    for (const [dx,dz] of [[0,0],[0.5,0],[-0.5,0],[0,0.5],[0,-0.5]]) {
      await page.evaluate(([x,z]) => window.__kloversWorld.place(x,z), [it.x+dx, it.z+dz]);
      await page.waitForTimeout(900);
      await page.keyboard.press("KeyE");
      await page.waitForTimeout(700);
      if (await done() || await card()) break;
    }
    // Answer whatever card came up: try its buttons until the step counts.
    let tried = new Set();
    let sameLabelStreak = 0, lastLabel = null;
    for (let n = 0; n < 40 && !(ok = await done()); n++) {
      const d = page.locator('[role=dialog]').last();
      if (!(await d.count())) break;
      const btns = await d.locator("button:visible:not([disabled])").all();
      let pick = null, label = "";
      for (const b of btns) {
        const t = ((await b.innerText().catch(()=>"")) || (await b.getAttribute("aria-label")) || "").trim();
        // استماع ("listening") is excluded on a chat/say card, where it's a
        // helper button beside the real reply options — tapping it is a
        // harmless no-op there, so leaving it untried just costs one wasted
        // iteration before the real option gets picked next turn. But a
        // plain vocabulary "learn" card has NO reply options at all: its
        // only two buttons are استماع (step 1, listen) and ترديد (step 2,
        // repeat), and the step won't complete until both are pressed in
        // that order. Excluding استماع there left the loop pressing ترديد
        // forever without ever satisfying step 1 — so it is NOT excluded;
        // it's tried like any other button, same as a chat's real reply.
        // تعلّم الأبجدية كاملة / البدء بالهانغول / متابعة التعلّم are real,
        // intentional marketing CTAs (letter/egg/locked cards' onGo(...) in
        // InteractionCard.tsx) that navigate clean out of the game to the
        // marketing site (e.g. /hangul-starter) — not a reply or a progress
        // action. Picking one here (as the harness once did on letterRace's
        // letter-giyeok step) leaves window.__kloversWorld undefined and
        // silently fails every mission attempted afterward, so these are
        // treated the same as the always-present "close" buttons: excluded.
        // مرة أخرى / Once more (round 5, 25 Dec 2026): a chat card's own
        // "Hear" button is always labeled استماع (copy.card.listen), on
        // every turn — including the finished/chatOver screen, which also
        // shows مرة أخرى (replay the whole conversation) beside تم (done).
        // The step is already marked done the instant chatOver is reached
        // (onChatDone fires markStep synchronously in WorldPage.tsx), so by
        // the time this screen is visible the loop's own done() check
        // should already have exited — except the loop reaches this screen
        // mid-iteration, tries استماع first (harmless no-op), and on the
        // NEXT iteration مرة أخرى was still untried and came before تم in
        // the DOM, so it got clicked and restarted the whole conversation
        // instead of recognizing the mission step as already finished —
        // confirmed live on say-auntie (hello mission): the loop looped the
        // full 3-turn conversation three times over before the retry budget
        // ran out, reporting a false "problem" on a step whose own content
        // had already completed correctly the first time through. Excluded
        // for the same reason as the always-present "close" buttons: it can
        // never be the right move once seen.
        if (/إغلاق|العودة|Close|🔊|اسمع|ميكروفون|سجّل|انطق|قلها|تعلّم الأبجدية كاملة|البدء بالهانغول|متابعة التعلّم|مرة أخرى|Once more/.test(t)) continue;
        if (!tried.has(t)) { pick = b; label = t; break; }
        pick ??= b; label ||= t;
      }
      const payBtn = d.locator("button:visible:not([disabled])").filter({ hasText: PAY });
      const notes = d.locator("button:visible:not([disabled])").filter({ hasText: "₩" });
      if (await notes.count()) { pick = notes.last(); label = "NOTE"; }
      else if (await payBtn.count()) { pick = payBtn.first(); label = "PAY"; }
      if (!pick) break;
      // A right pick on a quiz card can disable every option but "close" (which
      // we deliberately never click here) without this loop seeing `done()`
      // flip yet, so if the only candidate keeps repeating for a while with
      // nothing new on screen, stop insisting — one more click won't help.
      if (label === lastLabel) { if (++sameLabelStreak >= 5) break; } else { sameLabelStreak = 0; lastLabel = label; }
      if (n === 14) { console.log(await d.evaluate(e=>e.innerText+" || "+[...e.querySelectorAll("button")].map(b=>b.innerText.replace(/\n/g," ")+(b.disabled?"(x)":"")).join(" | "))); await shot(page, "shopdbg"); }
      tried.add(label);
      console.log("    click", JSON.stringify(label.slice(0,40)));
      if (tried.size > 25) break;
      // dispatchEvent, not click({force:true}) — confirmed with
      // quiz-isolate.mjs (round 5, 25 Dec 2026): the 3D scene's constant
      // repainting behind the dialog makes Playwright's own post-click
      // "wait until settled" check hang for the full 4-5s timeout even
      // though the click lands and the game's state flips correctly within
      // ~1s. force:true skips the PRE-click check but not that post-click
      // wait, so every quiz/chat answer in this loop was paying that cost
      // and, worse, occasionally reporting a caught timeout error on a
      // click that had already succeeded — the real source of the
      // repeated "quiz keeps re-clicking" reports in rounds 2-4. A direct
      // dispatchEvent needs no settle-wait at all: isolated retests of
      // every quiz across vowels/consonants/culture/alley/namsan all
      // landed in under 1.2s with the correct mission state immediately
      // after. The buttons here are already filtered to :visible and
      // :not([disabled]) just above, so dispatchEvent needs no further
      // actionability check of its own.
      await pick.dispatchEvent("click").catch(()=>{});
      await page.waitForTimeout(500);
      if (/التالي|متابعة|ردّ|ادفع/.test(label)) tried = new Set();
    }
    ok = await done();
    if (!ok) { problems.push({ step, card: await card() }); await shot(page, `fail-${m.id}-${step}`); }
    await closeAnyDialog();
  }
  st = await state();
  report[m.id] = { done: st.missionsDone.includes(m.id), secs: Math.round((Date.now()-t0)/1000), problems };
  console.log(m.id, JSON.stringify(report[m.id]));
}
console.log(errors.slice(0,8));
await browser.close();
