import { describe, expect, it } from "vitest";
import { nextClasses, wallToInstant } from "@/lib/courseClasses";

const NOW = new Date("2026-12-22T17:00:00Z");
const row = { weekday: 3, start_time: "12:00:00", duration_minutes: 60, timezone: "Asia/Kuala_Lumpur" };

describe("next classes on a course dashboard", () => {
  it("stays inside the package dates", () => {
    const got = nextClasses([{ ...row, effective_from: "2026-12-30", effective_to: "2027-01-26" }], 10, NOW);
    expect(got.map((d) => d.toISOString().slice(0, 10))).toEqual(["2026-12-30", "2027-01-06", "2027-01-13", "2027-01-20"]);
    expect(got[0].toISOString()).toBe("2026-12-30T04:00:00.000Z");
  });
  it("shows nothing for a package that ended, and keeps going for an open one", () => {
    expect(nextClasses([{ ...row, effective_to: "2026-12-22" }], 4, NOW)).toEqual([]);
    expect(nextClasses([{ ...row, effective_to: null }], 2, NOW)).toHaveLength(2);
  });
  it("reads the clock in the class time zone", () => {
    expect(wallToInstant("2026-12-30", "12:00", "Africa/Cairo").toISOString()).toBe("2026-12-30T10:00:00.000Z");
  });
});
