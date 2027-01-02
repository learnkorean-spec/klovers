import { describe, it, expect, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));
import { pickNextSlot, type UpcomingTrialSlot } from "@/hooks/useUpcomingTrialSlots";

const slot = (iso: string, language: string) => ({ startsAt: new Date(iso), language }) as UpcomingTrialSlot;
// The real list on 2 Jan 2027.
const arMorning = slot("2027-01-08T09:00:00Z", "arabic");
const enFriday = slot("2027-01-08T16:00:00Z", "english");
const enUsa = slot("2027-01-10T02:00:00Z", "english");
const all = [arMorning, enFriday, enUsa];

describe("pickNextSlot", () => {
  it("gives the soonest class in the visitor's language at a waking hour", () => {
    expect(pickNextSlot(all, true, "Africa/Cairo")).toBe(arMorning);
    expect(pickNextSlot(all, false, "Europe/Paris")).toBe(enFriday);
    expect(pickNextSlot(all, false, "America/New_York")).toBe(enFriday);
  });
  it("skips a class in the middle of the visitor's night", () => {
    expect(pickNextSlot(all, false, "Australia/Sydney")).toBe(enUsa); // Friday's is 3 am there
  });
  it("still offers something when every hour is awkward, and nothing when nothing is open", () => {
    expect(pickNextSlot([enUsa], false, "Europe/Paris")).toBe(enUsa);
    expect(pickNextSlot([arMorning], false, "Europe/Paris")).toBe(arMorning);
    expect(pickNextSlot([], false, "Europe/Paris")).toBeNull();
  });
});
