import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { buildNotice, noticeText, otherTimesLink, type Suggestion } from "../timeSuggestionNotice.ts";
import { tierCountries } from "../../../../src/lib/stripePrices";
import { HUNGARIAN_EGP, HUNGARIAN_USD } from "../../../../src/lib/coursePackages";

const base: Suggestion = {
  name: "Smoke Test", contact: "smoke@test.local", source: "hu_group",
  starts_at: "2026-12-24T17:00:00Z", duration_min: 60, timezone: "Africa/Cairo", status: "confirmed",
};

describe("time suggestion notice", () => {
  it("hu_group confirm carries the seat bot link, the 3 students rule and pay later", () => {
    const n = buildNotice(base, "abc123");
    const t = noticeText(n);
    expect(n.link).toBe("https://t.me/learnkoreanwithkloversbot?start=abc123");
    expect(t).toContain("https://t.me/learnkoreanwithkloversbot?start=abc123");
    expect(t).toContain("3 طلاب");
    expect(t).toContain("The group starts when 3 students join, and you pay only then.");
    expect(t).toContain("45 minutes");
  });

  it("decline points to the other times", () => {
    const n = buildNotice({ ...base, status: "declined" }, null);
    expect(n.link).toBe("https://kloversegy.com/learn-hungarian#start");
    expect(noticeText(n)).toContain("not available");
    expect(otherTimesLink("personal_trial_arabic")).toBe("https://kloversegy.com/learn-arabic");
  });

  it("plain confirm has the time and length and no link", () => {
    const n = buildNotice({ ...base, source: "enroll", duration_min: 60 }, null);
    expect(n.link).toBe("");
    expect(n.en).toContain("60 minutes");
  });

  it("never uses em or en dashes", () => {
    for (const status of ["confirmed", "declined"]) {
      for (const source of ["hu_group", "personal_trial_hungarian", "enroll"]) {
        expect(noticeText(buildNotice({ ...base, status, source }, "x"))).not.toMatch(/[\u2013\u2014]/);
      }
    }
  });
});

// The seat price for a suggested Hungarian group is set in SQL
// (hu_group_price_label); it must match priceLabel() in HungarianGroupPicker.
describe("hu_group_price_label matches the site prices", () => {
  const sql = readFileSync(resolve(__dirname, "../../../migrations/20261230121621_hungary_in_the_third_price_group.sql"), "utf8").replace(/\s+/g, " ").replace(/, /g, ",");
  it("Egypt is the EGP group price", () => {
    expect(sql).toContain(`= 'egypt' then '${HUNGARIAN_EGP.group.toLocaleString("en-US")} EGP'`);
  });
  for (const tier of ["local", "regional", "global"] as const) {
    it(`${tier} tier countries and price`, () => {
      const list = sql.split(`then '$${HUNGARIAN_USD[tier].group}'`)[0].split(" in (").pop()!;
      for (const c of tierCountries[tier].filter((x) => x !== "Egypt")) expect(list, c).toContain(`'${c.toLowerCase()}'`);
    });
  }
});
