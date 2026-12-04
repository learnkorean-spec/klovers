import { describe, it, expect } from "vitest";
import { joinLinkFor } from "./joinLink";

describe("joinLinkFor", () => {
  it("builds level-day slugs from the Cairo day_of_week (Sunday = 0)", () => {
    expect(joinLinkFor("hangul", 5)).toBe("https://kloversegy.com/join/hangul-friday");
    expect(joinLinkFor("l2", 0)).toBe("https://kloversegy.com/join/l2-sunday");
  });
  it("returns null when there is nothing to link to", () => {
    expect(joinLinkFor(null, 5)).toBeNull();
    expect(joinLinkFor("l1", null)).toBeNull();
    expect(joinLinkFor("l1", 9)).toBeNull();
  });
});
