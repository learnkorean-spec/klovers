import { describe, expect, it, vi } from "vitest";

// sender.ts reads Deno.env when it loads.
vi.hoisted(() => { (globalThis as Record<string, unknown>).Deno = { env: { get: () => undefined } }; });

import { buildLetter, dueLetter, startMs, whenLabel, type TrialBooking, type TrialSlot } from "../personalTrialLetters.ts";

const booking: TrialBooking = {
  id: "1", language: "hungarian", name: "Sara <b>", email: "a@test.local",
  confirmation_sent_at: null, reminder_sent_at: null, followup_sent_at: null,
};
const slot: TrialSlot = {
  slot_date: "2026-12-27", start_time: "17:00", timezone: "Africa/Cairo", duration_min: 30,
  audience: "arabic_speakers", meeting_url: "https://meet.google.com/x",
};
const start = Date.parse("2026-12-27T15:00:00Z");
const MIN = 60_000;
const confirmed = { ...booking, confirmation_sent_at: "x" };

describe("personal trial letters", () => {
  it("reads the class time in Cairo", () => expect(startMs(slot)).toBe(start));

  it("confirms, reminds two hours before, then sends the next step once", () => {
    expect(dueLetter(booking, slot, start - 2000 * MIN)).toBe("confirmation");
    expect(dueLetter(confirmed, slot, start - 121 * MIN)).toBeNull();
    expect(dueLetter(confirmed, slot, start - 119 * MIN)).toBe("reminder");
    expect(dueLetter({ ...confirmed, reminder_sent_at: "x" }, slot, start - 10 * MIN)).toBeNull();
    expect(dueLetter(confirmed, slot, start + 5 * MIN)).toBeNull();
    expect(dueLetter(confirmed, slot, start + 151 * MIN)).toBe("followup");
    expect(dueLetter({ ...confirmed, followup_sent_at: "x" }, slot, start + 151 * MIN)).toBeNull();
  });

  it("never writes to an old booking", () => expect(dueLetter(booking, slot, start + 1500 * MIN)).toBeNull());

  it("does not remind without a room", () =>
    expect(dueLetter(confirmed, { ...slot, meeting_url: null }, start - 60 * MIN)).toBeNull());

  it("writes Arabic to Arabic speakers and English to the rest, with no long dashes", () => {
    for (const kind of ["confirmation", "reminder", "followup"] as const) {
      const ar = buildLetter(kind, booking, slot);
      const en = buildLetter(kind, { ...booking, language: "arabic" }, { ...slot, audience: "americas" });
      expect(ar.subject).toMatch(/المجرية/);
      expect(en.subject).toMatch(/Arabic/);
      expect(ar.html).not.toContain("<b>");
      expect(`${ar.subject}${ar.html}${en.subject}${en.html}`).not.toMatch(/[—–]/);
      expect(`${ar.html}${en.html}`).not.toMatch(/Korean|الكورية/);
    }
    expect(buildLetter("followup", booking, slot).html).toContain("/ar/enroll/hungarian");
    expect(whenLabel({ ...slot, audience: "americas" }, false)).toMatch(/10:00 New York time/);
  });

  it("asks who is coming only when the question is switched on, and not after a yes", () => {
    const b = { ...booking, answer_token: "tok" };
    for (const kind of ["confirmation", "reminder"] as const) {
      expect(buildLetter(kind, b, slot).html).not.toContain("trial-answer");
      expect(buildLetter(kind, b, slot, undefined, true).html).toContain("/ar/trial-answer/tok");
      expect(buildLetter(kind, { ...b, answer: "yes" }, slot, undefined, true).html).not.toContain("trial-answer");
    }
  });
});
