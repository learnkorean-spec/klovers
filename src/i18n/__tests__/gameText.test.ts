import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import ar from "../games/ar.json";
import de from "../games/de.json";
import id from "../games/id.json";
import zh from "../games/zh.json";
import arWords from "../lessonWords/ar.json";
import deWords from "../lessonWords/de.json";
import idWords from "../lessonWords/id.json";
import zhWords from "../lessonWords/zh.json";

const dir = "src/components/games";
const FIELDS = /\b(?:english|explanation|casualMeaning|category|typeLabel|targetLabel|patternMeaning|situation|context|goal|setting|hint|description|item): "((?:[^"\\]|\\.)*)"/g;

describe("game lesson text", () => {
  const texts = new Set<string>();
  for (const file of readdirSync(dir).filter((f) => f.endsWith("Game.tsx"))) {
    for (const m of readFileSync(`${dir}/${file}`, "utf8").matchAll(FIELDS)) {
      if (/[A-Za-z]{2}/.test(m[1])) texts.add(m[1].replace(/\\"/g, '"'));
    }
  }

  it("finds the lesson lines", () => expect(texts.size).toBeGreaterThan(300));

  it.each(Object.entries({ ar, de, zh, id }))("has every line in %s", (_, table) => {
    expect([...texts].filter((t) => !(t in (table as Record<string, string>)))).toEqual([]);
  });

  it("marks the right answer in every question with fixed options", () => {
    for (const file of readdirSync(dir).filter((f) => f.endsWith("Game.tsx"))) {
      const src = readFileSync(`${dir}/${file}`, "utf8");
      for (const m of src.matchAll(/options: (\[[^\]]*\]),\s*(?:correct|answer): ("[^"]*")/g)) {
        const options = JSON.parse(m[1]) as string[];
        expect(options, file).toContain(JSON.parse(m[2]));
        expect(new Set(options).size, `${file} ${m[1]}`).toBe(options.length);
      }
    }
  });

  it("gives every lesson word a meaning in every language", () => {
    const keys = (...t: object[]) => new Set(t.flatMap((x) => Object.keys(x)));
    const all = keys(arWords, deWords, zhWords, idWords);
    for (const [name, games, words] of [["ar", ar, arWords], ["de", de, deWords], ["zh", zh, zhWords], ["id", id, idWords]] as const) {
      const has = keys(games, words);
      expect([...all].filter((k) => !has.has(k)), name).toEqual([]);
      expect(Object.values(words as Record<string, string>).filter((v) => !v.trim()), name).toEqual([]);
    }
  });
});
