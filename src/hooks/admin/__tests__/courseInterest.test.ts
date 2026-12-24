import { describe, expect, it, vi } from "vitest";
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { interestLabel, wantsToStart } from "../useCourseInterest";

const row = (course: string | null, start_with: string | null) => ({ user_id: "u", course, start_with });

describe("course interest in the student list", () => {
  it("reads as one short label", () => {
    expect(interestLabel(row("hungarian", "trial"))).toBe("Hungarian · Free trial");
    expect(interestLabel(row("korean", null))).toBe("Korean");
    expect(interestLabel(row(null, "undecided"))).toBe("Not sure yet");
    expect(interestLabel(undefined)).toBe("");
  });
  it("finds people to follow up: they want to start and have not enrolled", () => {
    expect(wantsToStart(row("english", "join"), "LEAD")).toBe(true);
    expect(wantsToStart(row("english", "join"), "ACTIVE")).toBe(false);
    expect(wantsToStart(row("english", "explore"), "LEAD")).toBe(false);
    expect(wantsToStart(undefined, "LEAD")).toBe(false);
  });
});
