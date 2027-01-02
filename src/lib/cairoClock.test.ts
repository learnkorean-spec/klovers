import { describe, expect, it } from "vitest";
import { nextCairoClockChange } from "./cairoClock";

describe("next clock change in Egypt", () => {
  it("is found from the time zone data, in both directions", () => {
    expect(nextCairoClockChange(new Date("2027-01-02T12:00:00Z"))).toEqual({ label: "30 Apr", sunday: "2027-05-02" });
    expect(nextCairoClockChange(new Date("2026-10-01T12:00:00Z"))).toEqual({ label: "30 Oct", sunday: "2026-11-01" });
  });
});
