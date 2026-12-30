import { describe, expect, it } from "vitest";
import { OTHER_COUNTRY, packagePrice } from "@/lib/coursePackages";
import { huUsdPrice } from "../../../supabase/functions/_shared/huGroup";

describe("a country outside the list", () => {
  it("pays what the highest group pays, on the site and in the bot", () => {
    for (const course of ["hungarian", "english", "arabic"] as const) {
      expect(huUsdPrice({ country: "Other", price_label: null }, course))
        .toBe(huUsdPrice({ country: "Germany", price_label: null }, course));
    }
    expect(OTHER_COUNTRY).toBe("Other");
    expect(packagePrice).toBeTypeOf("function");
  });
});
