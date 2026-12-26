import { describe, expect, it } from "vitest";
import { ALBUM_UI } from "../../config/album";
import { CHATS, CHATS2 } from "../../config/chats";
import { WORLD_COPY } from "../../config/copy";
import { GATHER_UI, gatherTurns } from "../../config/gathering";
import { loadWorldLanguage } from "../../config/localize";
import { memory } from "../../config/memories";
import { RUSH_UI } from "../../config/rush";
import { tourSlides } from "../../config/tour";
import { hasWorldText } from "../../config/worldText";
import type { WorldLang } from "../../config/copy";
import zhTable from "@/i18n/world.zh.json";
import deTable from "@/i18n/world.de.json";

const KEEP = new Set(["ko", "id", "roman", "voice", "icon", "src", "stop", "layout"]);
/** The texts of a value with their path, skipping Korean, names and keys. */
const texts = (v: unknown, path = ""): [string, string][] => {
  if (typeof v === "string") return [[path, v]];
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => (KEEP.has(k) ? [] : texts(x, `${path}.${k}`)));
  return [];
};
const tables = { WORLD_COPY, CHATS, CHATS2, ALBUM_UI, GATHER_UI, RUSH_UI } as unknown as Record<string, Record<string, unknown>>;

describe("the World in Chinese and German", () => {
  it("both tables have the same lines, all filled", () => {
    expect(Object.keys(deTable).sort()).toEqual(Object.keys(zhTable).sort());
    for (const t of [zhTable, deTable]) expect(Object.values(t).every((v) => v.trim())).toBe(true);
  });

  it.each(["zh", "de"] as const)("%s: arrives in every table and almost nothing stays English", async (lang) => {
    await loadWorldLanguage(lang);
    expect(hasWorldText(lang)).toBe(true);
    const left: string[] = [];
    let all = 0;
    for (const [name, table] of Object.entries(tables)) {
      const mine = new Map(texts(table[lang]));
      for (const [path, en] of texts(table.en)) {
        // Sentences only: romanised Korean ("ne, juseyo.") and names stay.
        if (!/\b(the|you|is|a|to|of|and|your|in|it)\b/i.test(en) || en.split(" ").length < 3) continue;
        all++;
        if (mine.get(path) === en) left.push(`${name}${path}: ${en}`);
      }
    }
    // A few new lines may wait for their translation; a whole part may not.
    expect(left.length, left.slice(0, 20).join("\n")).toBeLessThan(all * 0.1);
  });

  it("numbers go into their sentence, and the other parts follow the language", async () => {
    await loadWorldLanguage("zh");
    await loadWorldLanguage("de");
    const zh = "zh" as WorldLang;
    expect(WORLD_COPY[zh].shop.price.gloss("2,000" as never)).toBe("一共2,000韩元。");
    expect(WORLD_COPY["de" as WorldLang].chapterUi.chapter(3 as never)).toBe("Kapitel 3");
    expect(memory(zh, "warmth").title).toBe("温暖");
    expect(memory(zh, "warmth").ko).toBe(memory("en", "warmth").ko);
    expect(gatherTurns(zh, "adam")[0].ask).toMatch(/[\u4e00-\u9fff]/);
    expect(tourSlides(zh)[1].title).toBe("为什么选 Klovers");
    expect(tourSlides(zh)[1].items[0].icon).toBe("live");
    expect(memory("en", "warmth").title).toBe("Warmth");
    expect(WORLD_COPY.en.gotIt).toBe("Got it");
  });
});
