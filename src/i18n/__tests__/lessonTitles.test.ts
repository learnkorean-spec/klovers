import { describe, expect, it } from "vitest";
import de from "../lessonTitles/de.json";
import id from "../lessonTitles/id.json";
import zh from "../lessonTitles/zh.json";

describe("lesson titles", () => {
  it("has the same titles and descriptions in every language", () => {
    const keys = Object.keys(de).sort();
    expect(keys.length).toBeGreaterThan(600);
    expect(Object.keys(zh).sort()).toEqual(keys);
    expect(Object.keys(id).sort()).toEqual(keys);
    for (const t of [de, zh, id]) expect(Object.values(t).filter((v) => !v.trim())).toEqual([]);
  });
});
