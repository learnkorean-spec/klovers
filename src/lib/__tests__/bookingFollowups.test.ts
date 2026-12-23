import { describe, expect, it } from "vitest";
import { groupClass, nextStep, waitingText } from "../../../supabase/functions/_shared/bookingFollowups";

const now = Date.parse("2027-02-10T12:00:00Z");
const at = (hours: number) => new Date(now - hours * 3_600_000).toISOString();
const b = { plan_type: "group", needed: 2, admin_notes: "" };

describe("bookings that stopped half way", () => {
  it("nudges an unfinished booking once, not at once and not for ever", () => {
    expect(nextStep({ ...b, stage: "unfinished", since: at(1) }, now)).toBeNull();
    expect(nextStep({ ...b, stage: "unfinished", since: at(4) }, now)).toBe("nudge_unfinished");
    expect(nextStep({ ...b, stage: "unfinished", since: at(4), admin_notes: "[nudge_unfinished 2027]" }, now)).toBeNull();
    expect(nextStep({ ...b, stage: "unfinished", since: at(24 * 8) }, now)).toBeNull();
  });
  it("emails the bot link first and tells Re a day later", () => {
    expect(nextStep({ ...b, stage: "no_telegram", since: at(30) }, now)).toBe("nudge_telegram");
    expect(nextStep({ ...b, stage: "no_telegram", since: at(30), admin_notes: "[nudge_telegram x]" }, now)).toBe("alert_telegram");
  });
  it("offers another time after a week, only while the class is short", () => {
    expect(nextStep({ ...b, stage: "waiting", since: at(24 * 7) }, now)).toBe("nudge_waiting");
    expect(nextStep({ ...b, stage: "waiting", since: at(24 * 7), needed: 0 }, now)).toBeNull();
    expect(nextStep({ ...b, stage: "waiting", since: at(24 * 39), admin_notes: "[nudge_waiting x]" }, now)).toBe("alert_waiting");
    expect(waitingText({ ...b, name: "Mona Ali", class_name: "Level 1" } as never, null)).toContain("طالبين");
  });
  it("puts a Monday 19:00 Cairo class on Tuesday 01:00 in Kuala Lumpur", () => {
    expect(groupClass("g", "2027-01-11", 1, "19:00:00", 60)).toMatchObject({ weekday: 2, start_time: "01:00", effective_to: "2027-04-05" });
  });
});
