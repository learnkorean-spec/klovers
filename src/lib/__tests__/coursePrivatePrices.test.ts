import { describe, expect, it } from "vitest";
import { privatePrice, COURSES } from "../../../supabase/functions/_shared/coursePrivate";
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
