import { describe, expect, it } from "vitest";
import { courseFocus, privatePrice, COURSES } from "../../../supabase/functions/_shared/coursePrivate";
import { durationsFor, packagePrice } from "@/lib/coursePackages";
import { tierCountries } from "@/lib/stripePrices";

describe("private course prices on the server", () => {
  it("match the prices the enrol page shows, for every country", () => {
    for (const course of COURSES) {
      for (const country of Object.values(tierCountries).flat()) {
        for (const months of durationsFor(course)) {
          expect(privatePrice(course, months, country)).toEqual(packagePrice(course, "private", months, country));
        }
      }
    }
  });
});

describe("what a private student chose", () => {
  it("reaches the teacher as level and Arabic track", () => {
    expect(courseFocus({ course: "arabic", track: "egyptian", level: "level_2", lang: "en" })).toBe("Egyptian Arabic, Level 2");
    expect(courseFocus({ course: "english", level: "level_3", lang: "ar" })).toBe("المستوى 3");
    expect(courseFocus({ course: "hungarian", level: "level_1", lang: "ar" })).toBeNull();
    expect(courseFocus({ course: "english", level: "<b>x", lang: "en" })).toBeNull();
  });
});
