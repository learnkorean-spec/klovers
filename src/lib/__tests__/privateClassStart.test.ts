import { describe, expect, it } from "vitest";
import { classStarts, firstClassAt, startAfter } from "../../../supabase/functions/_shared/payLater";

describe("when a private student's weekly classes start", () => {
  it("starts on the date she picked, not the day the payment is confirmed", () => {
    expect(classStarts("[lang en]\n[start 2026-12-30]", 1, "2026-12-22")).toEqual(["2026-12-30"]);
    expect(firstClassAt({ weekday: 3, start_time: "12:00" }, "2026-12-30").toISOString()).toBe("2026-12-30T04:00:00.000Z");
  });
  it("gives two days of notice with no date, or one already past", () => {
    expect(classStarts(null, 2, "2026-12-22")).toEqual(["2026-12-24", "2026-12-24"]);
    expect(classStarts("[start 2026-12-10]", 1, "2026-12-22")).toEqual(["2026-12-24"]);
    expect(firstClassAt({ weekday: 3, start_time: "12:00" }, "2026-12-24").toISOString()).toBe("2026-12-30T04:00:00.000Z");
  });
  it("renews at the same time: ended classes are ignored, running ones are followed", () => {
    const slot = { weekday: 3, start_time: "12:00" };
    const row = (effective_to: string | null, note = "enrollment:old") => ({ weekday: 3, start_time: "12:00:00", effective_to, note });
    expect(startAfter([], slot, "2026-12-30", "enrollment:new")).toBe("2026-12-30");
    expect(startAfter([row("2026-12-22")], slot, "2026-12-30", "enrollment:new")).toBe("2026-12-30");
    expect(startAfter([row("2027-01-18")], slot, "2026-12-30", "enrollment:new")).toBe("2027-01-19");
    expect(startAfter([row(null)], slot, "2026-12-30", "enrollment:new")).toBeNull();
    expect(startAfter([row("2027-01-26", "enrollment:new")], slot, "2026-12-30", "enrollment:new")).toBeNull();
  });
});
