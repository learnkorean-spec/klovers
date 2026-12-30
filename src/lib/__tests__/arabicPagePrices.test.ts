import { describe, expect, it } from "vitest";
// @ts-expect-error plain .mjs data file without types
import { ARABIC_PAGES } from "../../../scripts/lib/arabic-pages.mjs";
import { packagePrice, type PackageCourse } from "@/lib/coursePackages";
import { toArabicDigits } from "@/lib/trustFigures";

/**
 * The Arabic page text search engines read kept the old October prices after
 * the table changed (found 30 Dec 2026). It must quote what the page charges.
 */
describe("Arabic static course pages quote the current monthly prices", () => {
  for (const course of ["hungarian", "english", "arabic"] as PackageCourse[]) {
    it(course, () => {
      const { body } = ARABIC_PAGES.find((p: { path: string }) => p.path === `/learn-${course}`);
      const section = body.slice(body.indexOf("<h2>الأسعار</h2>")).split("<h2>")[1];
      const shown = [...section.matchAll(/([٠-٩٬]+) (جنيه|دولار) شهريًا/g)].map((m: string[]) => `${m[1]} ${m[2]}`);
      const expected = (["private", "group"] as const).flatMap((type) =>
        ["Egypt", "Morocco", "Malaysia", "Germany"].map((country) => {
          const p = packagePrice(course, type, 1, country)!;
          return `${toArabicDigits(p.amount.toLocaleString("en-US")).replace(/,/g, "٬")} ${p.currency === "EGP" ? "جنيه" : "دولار"}`;
        }));
      expect(shown).toEqual(expected);
    });
  }
});

describe("Hungary is priced like the rest of Europe", () => {
  it("Hungarian: 50 USD group, 120 USD private", () => {
    expect(packagePrice("hungarian", "group", 1, "Hungary")).toEqual({ amount: 50, currency: "USD" });
    expect(packagePrice("hungarian", "private", 1, "Hungary")).toEqual({ amount: 120, currency: "USD" });
  });
});
