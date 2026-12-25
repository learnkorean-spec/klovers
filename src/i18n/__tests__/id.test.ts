import { afterEach, describe, expect, it } from "vitest";
import { de, hasTable, isFlatLanguage, loadFlatLanguage, setFlatLanguage } from "@/i18n/deRuntime";
import id from "@/i18n/id.json";

const placeholders = (s: string) => new Set(s.match(/\{\{?\w+\}?\}/g) ?? []);

describe("Bahasa table", () => {
  afterEach(() => setFlatLanguage("en"));

  it("keeps every placeholder of the English text", () => {
    const bad = Object.entries(id).filter(([en, text]) => [...placeholders(en)].sort().join() !== [...placeholders(text)].sort().join());
    expect(bad).toEqual([]);
  });

  it("fills English text only while Bahasa is active, and keeps its own translations block", async () => {
    await loadFlatLanguage("id");
    expect(de("Choose Your Plan")).toBe("Choose Your Plan");
    setFlatLanguage("id");
    expect(de("Choose Your Plan")).toBe("Pilih Paketmu");
    expect(hasTable("id")).toBe(true);
    expect(isFlatLanguage("id")).toBe(false);
  });
});
