import { afterEach, describe, expect, it } from "vitest";
import { de, deT, loadFlatLanguage, setFlatLanguage } from "@/i18n/deRuntime";
import zh from "@/i18n/zh.json";

const placeholders = (s: string) => new Set(s.match(/\{\{?\w+\}?\}/g) ?? []);

describe("Chinese display language", () => {
  afterEach(() => setFlatLanguage("en"));

  it("never uses a placeholder the English text does not have", () => {
    const bad = Object.entries(zh).filter(([en, text]) => {
      const known = placeholders(en);
      return [...placeholders(text)].some((p) => !known.has(p));
    });
    expect(bad).toEqual([]);
  });

  it("translates only while Chinese is active, and leaves unknown text in English", async () => {
    await loadFlatLanguage("zh");
    expect(de("Pricing")).toBe("Pricing");
    setFlatLanguage("zh");
    expect(de("Pricing")).toBe("价格");
    expect(deT`${3} classes`).toBe("3 节课");
    expect(de("Not in the table")).toBe("Not in the table");
  });

  it("does not tell Chinese readers that classes are taught in Arabic", () => {
    expect((zh as Record<string, string>)["Taught entirely in Arabic"]).toBe("英语授课");
  });
});
