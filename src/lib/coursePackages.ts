import { tierCountries, DURATION_CLASSES, type ClassType, type Duration, type TierKey } from "@/lib/stripePrices";

/** Hungarian monthly prices. Egypt pays in EGP (Re, 17 Dec 2026), every other country in USD. */
export const HUNGARIAN_EGP: Record<ClassType, number> = { group: 1750, private: 3250 };

export const HUNGARIAN_USD: Record<TierKey, Record<ClassType, number>> = {
  local: { group: 32, private: 60 },
  regional: { group: 40, private: 80 },
  global: { group: 50, private: 120 },
};

/** Courses sold on the /enroll/:course page (Re, 21 Dec 2026). */
export type PackageCourse = "hungarian" | "english" | "arabic";

type PriceRow = Record<ClassType, Record<Duration, number>>;

/**
 * English and Arabic prices per price group (Re, 28 Dec 2026, checked against
 * the market and local income: project doc klovers-fair-prices-check-2026-12-28).
 * Egypt pays in EGP. Korean has its own table (stripePrices.ts).
 */
export const COURSE_EGP: Record<"english" | "arabic", PriceRow> = {
  english: { group: { 1: 600, 3: 1650, 6: 3050 }, private: { 1: 2000, 3: 5600, 6: 10000 } },
  arabic: { group: { 1: 1200, 3: 3300, 6: 6100 }, private: { 1: 2350, 3: 6600, 6: 11750 } },
};

export const COURSE_USD: Record<"english" | "arabic", Record<TierKey, PriceRow>> = {
  english: {
    local: { group: { 1: 20, 3: 55, 6: 100 }, private: { 1: 50, 3: 140, 6: 250 } },
    regional: { group: { 1: 30, 3: 85, 6: 150 }, private: { 1: 65, 3: 180, 6: 310 } },
    global: { group: { 1: 50, 3: 140, 6: 250 }, private: { 1: 75, 3: 210, 6: 360 } },
  },
  arabic: {
    local: { group: { 1: 25, 3: 70, 6: 130 }, private: { 1: 50, 3: 140, 6: 250 } },
    regional: { group: { 1: 30, 3: 85, 6: 150 }, private: { 1: 70, 3: 195, 6: 335 } },
    global: { group: { 1: 60, 3: 170, 6: 300 }, private: { 1: 100, 3: 275, 6: 480 } },
  },
};

const TIERS: TierKey[] = ["local", "regional", "global"];

/** Hungarian is sold by the month only; English and Arabic use the 1, 3 and 6 month table. */
export const durationsFor = (course: PackageCourse): Duration[] => (course === "hungarian" ? [1] : [1, 3, 6]);

/** A country outside the list pays the highest group, in USD (Re, 31 Dec 2026). */
export const OTHER_COUNTRY = "Other";

export type PackagePrice = { amount: number; currency: "EGP" | "USD" };

export function packagePrice(course: PackageCourse, classType: ClassType, months: Duration, country: string): PackagePrice | null {
  const tier = country === OTHER_COUNTRY ? "global" : TIERS.find((t) => tierCountries[t].includes(country));
  if (course === "hungarian") {
    if (country === "Egypt") return { amount: HUNGARIAN_EGP[classType] * months, currency: "EGP" };
    return tier ? { amount: HUNGARIAN_USD[tier][classType] * months, currency: "USD" } : null;
  }
  if (country === "Egypt") return { amount: COURSE_EGP[course][classType][months], currency: "EGP" };
  return tier ? { amount: COURSE_USD[course][tier][classType][months], currency: "USD" } : null;
}

export function packageLabel(p: PackagePrice, months: Duration): string {
  const money = p.currency === "EGP" ? `${p.amount.toLocaleString("en-US")} EGP` : `$${p.amount}`;
  return `${money} · ${months} ${months === 1 ? "month" : "months"} (${DURATION_CLASSES[months]} classes)`;
}

