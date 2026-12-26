import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import ar from "../games/ar.json";
import de from "../games/de.json";
import id from "../games/id.json";
import zh from "../games/zh.json";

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
});
