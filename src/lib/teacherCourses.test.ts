import { describe, expect, it } from "vitest";
import { COURSE_LANGUAGES } from "@/lib/courses";
import { LEVEL_KEYS } from "@/constants/levels";
import { countSlots, languagesOfLevels, levelsOfLanguage, sortLevels, teachableLabel, toggleSlot, TEACHABLE_LEVELS, trackFor } from "./teacherCourses";

describe("teacher courses", () => {
  it("covers every language sold on the site, with unique keys", () => {
    for (const c of COURSE_LANGUAGES) expect(levelsOfLanguage(c.key).length).toBeGreaterThan(0);
    expect(new Set(TEACHABLE_LEVELS.map((l) => l.key)).size).toBe(TEACHABLE_LEVELS.length);
  });
  it("keeps the Korean keys older applications use", () => {
    expect(levelsOfLanguage("korean").map((l) => l.key)).toEqual(LEVEL_KEYS);
  });
  it("labels, sorts and groups", () => {
    expect(teachableLabel("arabic:egyptian:level_2")).toBe("Arabic · Egyptian 2");
    expect(teachableLabel("nope")).toBe("nope");
    expect(sortLevels(["english:level_1", "l2", "hangul"])).toEqual(["hangul", "l2", "english:level_1"]);
    expect(languagesOfLevels(["english:level_1", "l2"])).toEqual(["korean", "english"]);
  });
  it("sends only new teachers through the longer path", () => {
    expect(trackFor("starting")).toBe("new");
    expect(trackFor(null)).toBe("new");
    expect(trackFor("over_three")).toBe("experienced");
  });
  it("toggles weekly times and drops empty days", () => {
    const a = toggleSlot(toggleSlot({}, "mon", "evening"), "mon", "morning");
    expect(a).toEqual({ mon: ["morning", "evening"] });
    expect(countSlots(a)).toBe(2);
    expect(toggleSlot({ mon: ["morning"] }, "mon", "morning")).toEqual({});
  });
});
