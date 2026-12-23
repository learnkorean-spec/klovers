import { describe, expect, it } from "vitest";
import { matchTier, rankDeck } from "@/lib/exchangeMatching";

const p = (id: string, native_languages: string[], learning_languages: string[]) => ({ id, native_languages, learning_languages });
const me = p("me", ["ar"], ["ko"]);

describe("exchange deck order", () => {
  it("puts two-way pairs first, then teachers, then learners of my language, then study partners", () => {
    const people = [p("study", ["en"], ["ko"]), p("iTeach", ["en"], ["ar"]), p("theyTeach", ["ko"], ["en"]), p("pair", ["ko"], ["ar"])];
    expect(rankDeck(me, people).map((x) => x.id)).toEqual(["pair", "theyTeach", "iTeach", "study"]);
  });
  it("shows two English speakers learning Korean to each other", () => {
    expect(matchTier(p("a", ["en"], ["ko"]), p("b", ["en"], ["ko", "ja"]))).toBe(3);
  });
  it("shows people with nothing in common only when there is nobody else", () => {
    const none = p("none", ["it"], ["ru"]);
    expect(rankDeck(me, [none]).map((x) => x.id)).toEqual(["none"]);
    expect(rankDeck(me, [none, p("study", ["en"], ["ko"])]).map((x) => x.id)).toEqual(["study"]);
  });
  it("copes with missing lists", () => {
    expect(matchTier({ native_languages: null, learning_languages: null }, me)).toBe(4);
  });
});
