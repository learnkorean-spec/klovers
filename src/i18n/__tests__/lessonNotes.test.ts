import { describe, expect, it, vi } from "vitest";
vi.mock("@/contexts/LanguageContext", () => ({ useLanguage: () => ({ language: "en" }) }));
import { lessonNotesFile } from "@/i18n/useLessonNotes";

const files = import.meta.glob<Record<string, string>>("../lessonNotes/*/*.json", { eager: true, import: "default" });
const langs = ["ar", "de", "zh", "id"];
const parts = (l: string) => Object.keys(files).filter((f) => f.includes(`/${l}/`)).map((f) => f.split("/").pop()!).sort();

describe("lesson notes", () => {
  it("points a lesson to the piece that holds it", () => {
    expect(lessonNotesFile("de", 19)).toBe("./lessonNotes/de/0.json");
    expect(lessonNotesFile("de", 436)).toBe("./lessonNotes/de/21.json");
  });
  it("has the same pieces in every language, each filled", () => {
    for (const l of langs) expect(parts(l)).toEqual(parts("ar"));
    for (const t of Object.values(files)) for (const v of Object.values(t)) expect(v.trim()).not.toBe("");
  });
  it("covers the same English text in every language", () => {
    for (const p of parts("ar")) {
      const ar = Object.keys(files[`../lessonNotes/ar/${p}`]).filter((k) => /[A-Za-z]{4}/.test(k));
      for (const l of ["de", "zh", "id"]) {
        const have = files[`../lessonNotes/${l}/${p}`];
        expect(ar.filter((k) => !(k in have)), `${l}/${p}`).toEqual([]);
      }
    }
  });
});
