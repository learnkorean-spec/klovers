import { describe, expect, it } from "vitest";
import { subjectKey, subjectName, subjectSuggestions } from "./teacherSubjects";
import { languagesOfLevels, teachableLabel } from "./teacherCourses";
import { parseApplication } from "../../supabase/functions/_shared/teacherOnboarding";

describe("any language or subject", () => {
  it("saves known subjects under their English name, whatever was typed", () => {
    expect(subjectKey("الفرنسية", "ar")).toBe("other:French");
    expect(subjectKey(" french ", "ar")).toBe("other:French");
    expect(subjectKey("الرياضيات", "ar")).toBe("other:Mathematics");
    expect(subjectKey("Korean", "en")).toBe("korean");
    expect(subjectKey("Origami", "en")).toBe("other:Origami");
    expect(subjectKey("x", "en")).toBeNull();
    expect(subjectKey("<b>:Art", "en")).toBe("other:b Art");
  });
  it("shows them in the reader's language", () => {
    expect(subjectName("other:French", "ar")).toBe("الفرنسية");
    expect(teachableLabel("other:Origami")).toBe("Origami");
    expect(languagesOfLevels(["other:French", "l1"])).toEqual(["korean", "other:French"]);
  });
  it("offers every suggestion once, and the server accepts all of them", () => {
    const all = subjectSuggestions("en");
    expect(new Set(all.map((s) => s.en)).size).toBe(all.length);
    for (const s of all) {
      const key = subjectKey(s.label, "en")!;
      const r = parseApplication({ full_name: "Test", email: "t@example.com", years_experience: "starting", languages: [key], course_levels: [key] });
      expect(r.ok, key).toBe(true);
    }
  });
  it("refuses markup from a direct request", () => {
    const r = parseApplication({ full_name: "Test", email: "t@example.com", years_experience: "starting", languages: ["other:<b>x"], course_levels: ["other:<b>x"] });
    expect(r.ok).toBe(false);
  });
});
