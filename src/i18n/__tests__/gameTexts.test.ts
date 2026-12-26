import { afterEach, describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gx, loadGameTexts, setGameLanguage } from "@/i18n/gameTexts";
import zh from "@/i18n/games.zh.json";
import de from "@/i18n/games.de.json";
import ar from "@/i18n/games.ar.json";

import wordsZh from "@/i18n/lessonWords.zh.json";
import wordsDe from "@/i18n/lessonWords.de.json";
import wordsAr from "@/i18n/lessonWords.ar.json";

const dir = join(process.cwd(), "src/components/games");
const files = readdirSync(dir).filter((f) => f.endsWith("Game.tsx"));
const tables: Record<string, Record<string, string>> = { zh, de, ar };

describe("texts inside the games", () => {
  afterEach(() => setGameLanguage("en"));

  it("the three tables have the same lines and none is empty", () => {
    const keys = Object.keys(zh).sort();
    for (const table of Object.values(tables)) {
      expect(Object.keys(table).sort()).toEqual(keys);
      expect(Object.values(table).every((v) => v.trim().length > 0)).toBe(true);
    }
  });

  it("the lesson words are there in the three languages", async () => {
    const keys = Object.keys(wordsZh).sort();
    expect(keys.length).toBeGreaterThan(1000);
    for (const table of [wordsDe, wordsAr] as Record<string, string>[]) {
      expect(Object.keys(table).sort()).toEqual(keys);
      expect(Object.values(table).every((v) => v.trim().length > 0)).toBe(true);
    }
    await loadGameTexts("ar");
    setGameLanguage("ar");
    expect(gx("to eat")).toBe("يأكل");
    expect(gx("Family")).toBe("عائلة");
  });

  it("every English text a game shows has a translation", () => {
    const missing: string[] = [];
    for (const file of files) {
      const source = readFileSync(join(dir, file), "utf8");
      const texts = [
        ...source.matchAll(/gx\("((?:[^"\\\n]|\\.)*)"\)/g),
        ...source.matchAll(/\b(?:english|explanation|context|setting|goal|title|typeLabel|category|casualMeaning|patternMeaning|description|meaning|hint|situation|item):\s*"((?:[^"\\\n]|\\.)*)"/g),
      ].map((m) => JSON.parse(`"${m[1]}"`) as string);
      for (const text of texts) if (/[A-Za-z]{2}/.test(text) && !(text in zh)) missing.push(`${file}: ${text}`);
    }
    expect(missing).toEqual([]);
  });

  it("no question shows two answers with the same words", () => {
    const doubles: string[] = [];
    for (const file of files) {
      const source = readFileSync(join(dir, file), "utf8");
      for (const m of source.matchAll(/options:\s*(\[[^\]]*\])/g)) {
        let options: string[];
        try {
          options = JSON.parse(m[1]);
        } catch {
          continue;
        }
        for (const [lang, table] of Object.entries(tables)) {
          if (new Set(options.map((o) => table[o] ?? o)).size < options.length) doubles.push(`${lang} ${file}: ${m[1]}`);
        }
      }
    }
    expect(doubles).toEqual([]);
  });

  it("gives the visitor's language, and English when there is no line", async () => {
    await loadGameTexts("zh");
    expect(gx("Family")).toBe("Family");
    setGameLanguage("zh");
    expect(gx("Family")).toBe("家人");
    expect(gx("not in the table")).toBe("not in the table");
  });
});
