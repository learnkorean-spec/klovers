import { describe, expect, it } from "vitest";
import { needsAttendanceDecision } from "./attendanceDecision";

describe("needsAttendanceDecision", () => {
  const today = "2027-01-02";
  it("keeps yesterday's class and drops October placeholders", () => {
    expect(needsAttendanceDecision("2027-01-01", today, false)).toBe(true);
    expect(needsAttendanceDecision("2026-10-23", today, false)).toBe(false);
  });
  it("keeps an old class the student answered, never a future one", () => {
    expect(needsAttendanceDecision("2026-10-23", today, true)).toBe(true);
    expect(needsAttendanceDecision("2027-01-08", today, true)).toBe(false);
  });
});
