import { describe, it, expect, vi } from "vitest";

vi.mock("@/lib/leadTracking", () => ({ logEngagementEvent: vi.fn() }));
import { isTrialLink } from "./useSisterSiteFunnel";

describe("isTrialLink", () => {
  it("matches the trial anchors, with or without a page path", () => {
    for (const href of ["#trial", "#trial-booking", "/learn-english#trial", "/ar/learn-arabic#trial-booking"]) {
      expect(isTrialLink(href)).toBe(true);
    }
  });
  it("ignores other links", () => {
    for (const href of ["#pricing", "/contact?subject=English+lessons", "/free-trial", null]) {
      expect(isTrialLink(href)).toBe(false);
    }
  });
});
