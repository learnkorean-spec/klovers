import { describe, it, expect } from "vitest";
import { arabicTwinOf, englishTwinOf, isArabicUrl, arabicMetaFor, languageFromSearch } from "./arabicRoutes";

describe("arabicRoutes", () => {
  it("pairs the homepage and the seven pages", () => {
    expect(arabicTwinOf("/")).toBe("/ar");
    for (const p of ["/courses", "/pricing", "/free-trial", "/faq", "/about", "/placement-test", "/blog"]) {
      expect(arabicTwinOf(p)).toBe(`/ar${p}`);
      expect(englishTwinOf(`/ar${p}`)).toBe(p);
      expect(isArabicUrl(`/ar${p}`)).toBe(true);
      expect(arabicMetaFor(`/ar${p}`)?.title).toMatch(/[؀-ۿ]/);
    }
  });

  it("pairs the Voca and Buda article libraries", () => {
    for (const p of ["/learn-english/articles", "/learn-hungarian/articles/hungarian-cases-made-simple"]) {
      expect(arabicTwinOf(p)).toBe(`/ar${p}`);
      expect(englishTwinOf(`/ar${p}`)).toBe(p);
      expect(isArabicUrl(`/ar${p}`)).toBe(true);
      expect(arabicMetaFor(`/ar${p}`)).toBeNull();
    }
    expect(arabicTwinOf("/learn-english/articles/Bad_Slug")).toBeNull();
  });

  it("pairs the enrol and language exchange pages, which have no prerendered copy", () => {
    for (const p of ["/enroll/english", "/enroll/arabic", "/enroll/hungarian", "/exchange", "/exchange/app", "/join/abc"]) {
      expect(arabicTwinOf(p)).toBe(`/ar${p}`);
      expect(isArabicUrl(`/ar${p}`)).toBe(true);
    }
    expect(arabicTwinOf("/enroll/german")).toBeNull();
  });

  it("does not invent twins", () => {
    expect(arabicTwinOf("/world")).toBeNull();
    // Articles keep their own URLs; only the blog index is paired.
    expect(arabicTwinOf("/blog/korean-numbers-guide")).toBeNull();
    expect(englishTwinOf("/ar/blog/korean-numbers-guide-ar")).toBeNull();
    expect(englishTwinOf("/ar/world")).toBeNull();
    expect(isArabicUrl("/pricing")).toBe(false);
    expect(isArabicUrl("/ar")).toBe(true);
    expect(arabicMetaFor("/ar")).toBeNull();
  });
});

describe("languageFromSearch", () => {
  it("reads an explicit ?lang choice", () => {
    expect(languageFromSearch("?lang=en")).toBe("en");
    expect(languageFromSearch("?utm_source=cv&lang=ar")).toBe("ar");
  });

  it("ignores anything else", () => {
    expect(languageFromSearch("")).toBeNull();
    expect(languageFromSearch("?lang=fr")).toBeNull();
    expect(languageFromSearch("?language=en")).toBeNull();
  });
});
