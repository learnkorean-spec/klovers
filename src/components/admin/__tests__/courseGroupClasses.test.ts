import { vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { describe, expect, it } from "vitest";
import { packageClasses, pastClassDates } from "../HungarianGroups";
import { BUDA_TRACKS, budaTrackTitle } from "@/constants/budaGuideAudio";

const slot = { day_of_week: 2, start_time: "12:00:00", timezone: "Africa/Cairo", duration_min: 45, start_date: "2027-01-05", status: "live" as const };

describe("course group balance", () => {
  it("counts only classes that are over, from the start or from when she joined", () => {
    expect(pastClassDates(slot, "2026-12-20T00:00:00Z", new Date("2027-01-12T10:50:00Z"))).toEqual(["2027-01-05", "2027-01-12"]);
    expect(pastClassDates(slot, "2026-12-20T00:00:00Z", new Date("2027-01-12T10:30:00Z"))).toEqual(["2027-01-05"]);
    expect(pastClassDates(slot, "2027-01-08T00:00:00Z", new Date("2027-01-20T00:00:00Z"))).toEqual(["2027-01-12", "2027-01-19"]);
    expect(pastClassDates({ ...slot, status: "forming" }, "2026-12-20T00:00:00Z", new Date("2027-02-01T00:00:00Z"))).toEqual([]);
  });
  it("reads the number of classes from the package", () => {
    expect(packageClasses("$170 · 3 months (12 classes)")).toBe(12);
    expect(packageClasses("1,750 EGP")).toBe(4);
    expect(packageClasses(null)).toBe(4);
  });
});

it("every Buda recording has an English title", () => {
  for (const t of BUDA_TRACKS) expect(budaTrackTitle(t.title)).not.toMatch(/[\u0600-\u06ff]/);
});
