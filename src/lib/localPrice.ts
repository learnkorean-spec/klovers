import { getPriceFor, normalizeCountry, type ClassType, type Duration } from "@/lib/stripePrices";
import { priceCountryFromTimezone } from "@/lib/priceCountry";
import { deT } from "@/i18n/deRuntime";
import { toArabicDigits } from "@/lib/trustFigures";

/**
 * Prices shown in the visitor's own currency, on the whole site (Re, 28 Dec 2026: "each
 * country they choose must show the native currency", then "yes all website").
 * This replaces her 30 Sep rule (USD for every country but Egypt).
 * Display only. A price charged in USD keeps its USD amount next to it, and the
 * booking still carries USD. Korean in the Gulf, Europe, East Asia, Canada and
 * Australia is really charged in the local currency (getPriceFor), so that
 * amount is shown as it is, never converted from here.
 *
 * Units per 1 USD, open.er-api.com, 28 Dec 2026. Refresh when they drift
 * (TRY and ARS move the fastest). Syria, Sudan and Yemen are left out on
 * purpose: the official rate there is far from the one people really pay, so
 * those three keep USD. Egypt has its own EGP prices in coursePackages.ts.
 */
export const USD_RATES: Record<string, { currency: string; rate: number; ar: string }> = {
  "Morocco": { currency: "MAD", rate: 10.29, ar: "درهم مغربي" },
  "Tunisia": { currency: "TND", rate: 3.119, ar: "دينار تونسي" },
  "Algeria": { currency: "DZD", rate: 140.1, ar: "دينار جزائري" },
  "Libya": { currency: "LYD", rate: 6.528, ar: "دينار ليبي" },
  "Jordan": { currency: "JOD", rate: 0.709, ar: "دينار أردني" },
  "Lebanon": { currency: "LBP", rate: 89500, ar: "ليرة لبنانية" },
  "Iraq": { currency: "IQD", rate: 1513, ar: "دينار عراقي" },
  "Malaysia": { currency: "MYR", rate: 4.159, ar: "رينجت" },
  "Indonesia": { currency: "IDR", rate: 18439, ar: "روبية إندونيسية" },
  "Thailand": { currency: "THB", rate: 34, ar: "بات تايلاندي" },
  "Vietnam": { currency: "VND", rate: 25920, ar: "دونغ فيتنامي" },
  "Philippines": { currency: "PHP", rate: 64.12, ar: "بيزو فلبيني" },
  "India": { currency: "INR", rate: 93, ar: "روبية هندية" },
  "Pakistan": { currency: "PKR", rate: 276.6, ar: "روبية باكستانية" },
  "Brazil": { currency: "BRL", rate: 5.649, ar: "ريال برازيلي" },
  "Mexico": { currency: "MXN", rate: 19.86, ar: "بيزو مكسيكي" },
  "Colombia": { currency: "COP", rate: 3403, ar: "بيزو كولومبي" },
  "Argentina": { currency: "ARS", rate: 1630, ar: "بيزو أرجنتيني" },
  "Turkey": { currency: "TRY", rate: 51.65, ar: "ليرة تركية" },
  "UAE": { currency: "AED", rate: 3.6725, ar: "درهم إماراتي" },
  "Saudi Arabia": { currency: "SAR", rate: 3.75, ar: "ريال سعودي" },
  "Qatar": { currency: "QAR", rate: 3.64, ar: "ريال قطري" },
  "Bahrain": { currency: "BHD", rate: 0.376, ar: "دينار بحريني" },
  "Oman": { currency: "OMR", rate: 0.3845, ar: "ريال عُماني" },
  "Kuwait": { currency: "KWD", rate: 0.3112, ar: "دينار كويتي" },
  "United Kingdom": { currency: "GBP", rate: 0.782, ar: "جنيه إسترليني" },
  "Germany": { currency: "EUR", rate: 0.9347, ar: "يورو" },
  "France": { currency: "EUR", rate: 0.9347, ar: "يورو" },
  "Hungary": { currency: "HUF", rate: 343, ar: "فورنت" }, // 30 Dec 2026
  "Canada": { currency: "CAD", rate: 1.434, ar: "دولار كندي" },
  "Australia": { currency: "AUD", rate: 1.536, ar: "دولار أسترالي" },
  "Japan": { currency: "JPY", rate: 161.9, ar: "ين ياباني" },
  "South Korea": { currency: "KRW", rate: 1334, ar: "وون كوري" },
  "China": { currency: "CNY", rate: 6.686, ar: "يوان صيني" },
};

/** Countries that keep USD on purpose: the US itself, and three with no usable rate. */
export const USD_ONLY = ["United States", "Syria", "Sudan", "Yemen"];

/** Arabic currency names, for every currency the site can show. */
export const CURRENCY_NAMES_AR: Record<string, string> = {
  EGP: "جنيه", USD: "دولار",
  ...Object.fromEntries(Object.values(USD_RATES).map((r) => [r.currency, r.ar])),
};

type Money = { amount: number; currency: string };

/** 187.5 -> 188, 15.56 -> 15.6, 921950 -> 922000: amounts people can read. */
export function tidy(n: number): number {
  if (n < 100) return Math.round(n * 10) / 10;
  const step = n >= 100_000 ? 1000 : n >= 10_000 ? 100 : n >= 1000 ? 10 : 1;
  return Math.round(n / step) * step;
}

/** A USD price converted for a country; anything else, or no rate, is null. */
export function toLocal(p: Money, country: string): Money | null {
  const r = USD_RATES[country];
  return r && p.currency === "USD" ? { amount: tidy(p.amount * r.rate), currency: r.currency } : null;
}

/** "$40", "1,200 EGP", "225 SAR" / "٤٠ دولار", "٢٢٥ ريال سعودي". */
export function moneyText(p: Money, isAr: boolean, arabicDigits = isAr): string {
  const n = p.amount.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (isAr) return `${arabicDigits ? toArabicDigits(n).replace(/,/g, "٬").replace(/\./g, "٫") : n} ${CURRENCY_NAMES_AR[p.currency] ?? p.currency}`;
  return p.currency === "USD" ? `$${n}` : `${n} ${p.currency}`;
}

/** "188 SAR" / "188 ريال سعودي", or null when the price is already in the right currency. */
export function localPriceText(p: Money, country: string, isAr: boolean, arabicDigits = false): string | null {
  const local = toLocal(p, country);
  return local ? moneyText(local, isAr, arabicDigits) : null;
}

/** "Charged as $40", printed under a converted price. */
export function chargedText(p: Money, isAr: boolean, isId = false): string {
  if (isAr) return `الدفع: ${moneyText(p, true)}`;
  return isId ? `Ditagih sebagai ${moneyText(p, false)}` : deT`Charged as ${moneyText(p, false)}`;
}

/**
 * One Korean bundle for one country: what to show, and the USD really charged
 * when the shown amount is a conversion (null when it is charged as shown).
 */
export function koreanPrice(country: string, classType: ClassType, months: Duration): { shown: Money; charged: Money | null } | null {
  const p = getPriceFor(country, "", classType, months);
  if (!p) return null;
  const local = toLocal(p, country);
  return local ? { shown: local, charged: p } : { shown: p, charged: null };
}

/** The visitor's country from the browser time zone, "" when it names none. */
export function visitorCountry(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    return normalizeCountry("", tz) || priceCountryFromTimezone(tz) || "";
  } catch {
    return "";
  }
}

const EGP_PER_USD = 53.88; // same source and day as USD_RATES

/**
 * "About 26 SAR" for a shop price in minor units. The shop charges EGP on the
 * Arabic page and USD elsewhere, so this is only an extra line. Null for free
 * items, for Egypt and where the country is unknown or uses USD.
 */
export function shopLocalText(minor: number, currency: string, isAr: boolean, isId = false, country = visitorCountry()): string | null {
  const cur = currency.toUpperCase();
  if (!minor || (cur !== "USD" && cur !== "EGP")) return null;
  const usd = minor / 100 / (cur === "EGP" ? EGP_PER_USD : 1);
  const text = localPriceText({ amount: usd, currency: "USD" }, country, isAr, true);
  if (!text) return null;
  return isAr ? `حوالي ${text}` : isId ? `Sekitar ${text}` : deT`About ${text}`;
}
