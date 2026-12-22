import { describe, it, expect } from "vitest";
import { weeklyClassFromSuggestion } from "../weeklyClassFromSuggestion";

describe("weeklyClassFromSuggestion", () => {
  it("uses the teacher's weekday and clock, across midnight too", () => {
    // Sunday 17:00 UTC is Monday 01:00 in Kuala Lumpur.
    expect(weeklyClassFromSuggestion("2026-12-27T17:00:00Z", "Asia/Kuala_Lumpur"))
      .toEqual({ weekday: 1, start_time: "01:00:00", effective_from: "2026-12-28" });
  });
});
