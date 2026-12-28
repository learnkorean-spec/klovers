import type { PackagePrice } from "@/lib/coursePackages";
import { toArabicDigits } from "@/lib/trustFigures";

/**
 * Course prices shown in the visitor's own currency (Re, 28 Dec 2026: "each
 * country they choose must show the native currency"). Display only: English,
 * Arabic and Hungarian are charged in USD outside Egypt, so the USD amount is
 * always printed next to these, and the booking still carries USD.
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
  "Canada": { currency: "CAD", rate: 1.434, ar: "دولار كندي" },
  "Australia": { currency: "AUD", rate: 1.536, ar: "دولار أسترالي" },
  "Japan": { currency: "JPY", rate: 161.9, ar: "ين ياباني" },
  "South Korea": { currency: "KRW", rate: 1334, ar: "وون كوري" },
  "China": { currency: "CNY", rate: 6.686, ar: "يوان صيني" },
};

/** Countries that keep USD on purpose: the US itself, and three with no usable rate. */
export const USD_ONLY = ["United States", "Syria", "Sudan", "Yemen"];

/** 187.5 -> 188, 15.56 -> 15.6, 921950 -> 922000: amounts people can read. */
function tidy(n: number): number {
  if (n < 100) return Math.round(n * 10) / 10;
  const step = n >= 100_000 ? 1000 : n >= 10_000 ? 100 : n >= 1000 ? 10 : 1;
  return Math.round(n / step) * step;
}

/** "188 SAR" / "188 ريال سعودي", or null when the price is already in the right currency. */
export function localPriceText(p: PackagePrice, country: string, isAr: boolean, arabicDigits = false): string | null {
  const r = USD_RATES[country];
  if (!r || p.currency !== "USD") return null;
  const n = tidy(p.amount * r.rate).toLocaleString("en-US");
  if (!isAr) return `${n} ${r.currency}`;
  return `${arabicDigits ? toArabicDigits(n).replace(/,/g, "٬").replace(/\./g, "٫") : n} ${r.ar}`;
}
