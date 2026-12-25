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
        // استماع (the noun, "listening") is a step label on a "say" card, not
        // an answer choice, and the old pattern only caught استمع (the verb,
        // "listen!") — so this got picked as an untried "option" forever.
        if (/إغلاق|العودة|Close|🔊|اسمع|استمع|استماع|ميكروفون|سجّل|انطق|قلها/.test(t)) continue;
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
      // force: true — Playwright's normal actionability wait can stall
      // indefinitely on this page because the 3D scene behind the dialog
      // keeps repainting every frame, which its stability check can read as
      // the button itself never settling. Confirmed with quiz-isolate.mjs:
      // the same click lands immediately and correctly once forced.
      await pick.click({ timeout: 4000, force: true }).catch(()=>{});
      await page.waitForTimeout(500);
      if (/التالي|متابعة|ردّ|ادفع/.test(label)) tried = new Set();
    }
    ok = await done();
    if (!ok) { problems.push({ step, card: await card() }); await shot(page, `fail-${m.id}-${step}`); }
    for (let k=0;k<3 && await card();k++) { const c = page.locator('[role=dialog]').last().getByRole("button",{name:/إغلاق|Close|تم|حسنًا|العودة إلى/}); if (await c.count()) await c.last().click().catch(()=>{}); else await page.keyboard.press("Escape"); await page.waitForTimeout(400); }
  }
  st = await state();
  report[m.id] = { done: st.missionsDone.includes(m.id), secs: Math.round((Date.now()-t0)/1000), problems };
  console.log(m.id, JSON.stringify(report[m.id]));
}
console.log(errors.slice(0,8));
await browser.close();
