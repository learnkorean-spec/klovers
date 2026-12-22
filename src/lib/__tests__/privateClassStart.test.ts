import { describe, expect, it } from "vitest";
import { classStarts, firstClassAt } from "../../../supabase/functions/_shared/payLater";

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
});
