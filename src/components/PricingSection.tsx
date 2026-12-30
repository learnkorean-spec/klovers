import { de, deT } from "@/i18n/deRuntime";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/contexts/LanguageContext";
import { toast } from "@/hooks/use-toast";
import { logLeadEvent, trackAndOpenWhatsApp } from "@/lib/leadTracking";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { normalizeCountry, tierCountries } from "@/lib/stripePrices";
import { RATING, toArabicDigits } from "@/lib/trustFigures";
import { supabase } from "@/integrations/supabase/client";
import KloverIcon from "@/components/KloverIcon";

/** Arabic names for the tier countries, so the Arabic page stays in one language. */
const COUNTRY_AR: Record<string, string> = {"Egypt": "مصر", "Morocco": "المغرب", "Tunisia": "تونس", "Algeria": "الجزائر", "Libya": "ليبيا", "Jordan": "الأردن", "Lebanon": "لبنان", "Iraq": "العراق", "Syria": "سوريا", "Sudan": "السودان", "Yemen": "اليمن", "Malaysia": "ماليزيا", "Indonesia": "إندونيسيا", "Thailand": "تايلاند", "Vietnam": "فيتنام", "Philippines": "الفلبين", "India": "الهند", "Pakistan": "باكستان", "Brazil": "البرازيل", "Mexico": "المكسيك", "Colombia": "كولومبيا", "Argentina": "الأرجنتين", "Turkey": "تركيا", "UAE": "الإمارات", "Saudi Arabia": "السعودية", "Qatar": "قطر", "Bahrain": "البحرين", "Oman": "عُمان", "Kuwait": "الكويت", "United States": "الولايات المتحدة", "United Kingdom": "المملكة المتحدة", "Germany": "ألمانيا", "France": "فرنسا", "Hungary": "المجر", "Canada": "كندا", "Australia": "أستراليا", "Japan": "اليابان", "South Korea": "كوريا الجنوبية", "China": "الصين"};
/** Bahasa (Indonesian/Malay) country names, since isId is Latin-script but
 *  country names are still worth localizing, same role as COUNTRY_AR. */
const COUNTRY_ID: Record<string, string> = {"Egypt": "Mesir", "Morocco": "Maroko", "Tunisia": "Tunisia", "Algeria": "Aljazair", "Libya": "Libya", "Jordan": "Yordania", "Lebanon": "Lebanon", "Iraq": "Irak", "Syria": "Suriah", "Sudan": "Sudan", "Yemen": "Yaman", "Malaysia": "Malaysia", "Indonesia": "Indonesia", "Thailand": "Thailand", "Vietnam": "Vietnam", "Philippines": "Filipina", "India": "India", "Pakistan": "Pakistan", "Brazil": "Brasil", "Mexico": "Meksiko", "Colombia": "Kolombia", "Argentina": "Argentina", "Turkey": "Turki", "UAE": "UEA", "Saudi Arabia": "Arab Saudi", "Qatar": "Qatar", "Bahrain": "Bahrain", "Oman": "Oman", "Kuwait": "Kuwait", "United States": "Amerika Serikat", "United Kingdom": "Inggris Raya", "Germany": "Jerman", "France": "Prancis", "Hungary": "Hungaria", "Canada": "Kanada", "Australia": "Australia", "Japan": "Jepang", "South Korea": "Korea Selatan", "China": "Tiongkok"};
const CURRENCY_AR = CURRENCY_NAMES_AR;
/** 3300 -> "٣٬٣٠٠", 22.6 -> "٢٢٫٦": Arabic-Indic digits with Arabic separators. */
const arNumber = (n: number): string =>
  toArabicDigits(n.toLocaleString("en-US")).replace(/,/g, "٬").replace(/\./g, "٫");


import { ipCountry } from "@/hooks/useVisitorCountry";
import { CURRENCY_NAMES_AR, chargedText, koreanPrice, tidy, visitorCountry } from "@/lib/localPrice";
type TierKey = "local" | "regional" | "global";

const tierIcons: Record<TierKey, React.ReactNode> = {
  local: <KloverIcon name="growth-chart" className="h-6 w-6" />,
  regional: <KloverIcon name="globe-plane" className="h-6 w-6" />,
  global: <KloverIcon name="game-crown" className="h-6 w-6" />,
};

const tierPrices: Record<TierKey, { duration: string; classes: string; usd: number }[]> = {
  local: [
    { duration: "1 Month", classes: "4 classes", usd: 25 },
    { duration: "3 Months", classes: "12 classes", usd: 70 },
    { duration: "6 Months", classes: "24 classes", usd: 130 },
  ],
  regional: [
    { duration: "1 Month", classes: "4 classes", usd: 40 },
    { duration: "3 Months", classes: "12 classes", usd: 110 },
    { duration: "6 Months", classes: "24 classes", usd: 200 },
  ],
  global: [
    { duration: "1 Month", classes: "4 classes", usd: 60 },
    { duration: "3 Months", classes: "12 classes", usd: 170 },
    { duration: "6 Months", classes: "24 classes", usd: 300 },
  ],
};

// Country prices, currencies and the tier-to-country map all live in
// @/lib/stripePrices so this page and the admin bundle picker read one table.

/** The visitor's own rows: their currency, and the USD charged when it is a conversion. */
const rowsFor = (country: string, classType: "group" | "private") =>
  ([["1 Month", "4 classes", 1], ["3 Months", "12 classes", 3], ["6 Months", "24 classes", 6]] as const).flatMap(([duration, classes, months]) => {
    const p = koreanPrice(country, classType, months);
    return p ? [{ duration, classes, local: p.shown.amount, currency: p.shown.currency, charged: p.charged }] : [];
  });

const privatePrices: Record<TierKey, { duration: string; classes: string; usd: number }[]> = {
  local: [
    { duration: "1 Month", classes: "4 classes", usd: 50 },
    { duration: "3 Months", classes: "12 classes", usd: 140 },
    { duration: "6 Months", classes: "24 classes", usd: 250 },
  ],
  regional: [
    { duration: "1 Month", classes: "4 classes", usd: 80 },
    { duration: "3 Months", classes: "12 classes", usd: 220 },
    { duration: "6 Months", classes: "24 classes", usd: 380 },
  ],
  global: [
    { duration: "1 Month", classes: "4 classes", usd: 120 },
    { duration: "3 Months", classes: "12 classes", usd: 330 },
    { duration: "6 Months", classes: "24 classes", usd: 580 },
  ],
};


const discountCountries: Partial<Record<TierKey, string>> = {
  local: "Egypt",
  regional: "Malaysia",
};

/**
 * The sentence in the Regional tier's translated description that promises a
 * Malaysia discount, in both languages. It is removed for every other country:
 * a visitor from Vietnam was being told about a discount that is not theirs.
 */
const MALAYSIA_DISCOUNT_SENTENCE = /\s*(Special discount for Malaysia students!|خصم خاص لطلاب ماليزيا!)\s*$/;

/** Flat, squared tags. The shared Badge is a puffy pill with a border and a
 *  shadow; three of them in a row read as a string of bubbles. */
const TAG =
  "whitespace-nowrap rounded-md border-0 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-none";

const tierKeys: TierKey[] = ["local", "regional", "global"];

const allCountries = tierKeys.flatMap((key) =>
  tierCountries[key].map((c) => ({ country: c, tier: key }))
);
allCountries.sort((a, b) => a.country.localeCompare(b.country));

type ClassType = "group" | "private";

const tierForCountry = (country: string): TierKey | null =>
  allCountries.find((c) => c.country === country)?.tier ?? null;

/** The visitor's timezone, or "" where the browser will not say. */
const browserTimezone = (): string => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "";
  } catch {
    return "";
  }
};

// The country the page prices in should be the visitor's, not the market we
// happen to sell most in. The timezone is all we have on the first paint, and
// a signed-in student's profiles.country replaces it when the profile lands.
// Egypt stays the last resort only because the page must never render with no
// country selected at all.
const seedCountry = (country?: string | null): string =>
  normalizeCountry(country ?? "", browserTimezone()) || visitorCountry() || "Egypt";

const PricingSection = () => {
  const navigate = useNavigate();
  const [selectedCountry, setSelectedCountry] = useState<string>(() => seedCountry());
  const [activeTier, setActiveTier] = useState<TierKey | null>(() => tierForCountry(seedCountry()));
  const [classType, setClassType] = useState<ClassType>("group");
  const { t, language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  // The badge and trust-strip strings below were English-only on a site whose
  // main script is Arabic. They live here rather than in translations.ts for
  // the same reason WhyLearnKorean's copy does: that file is too large to edit
  // in place with the tooling available. Move them when there is git access.
  const tr = (en: string, ar: string, id?: string) => (isAr ? ar : isId ? id ?? de(en) : de(en));
  const countryLabel = (c: string) => (isAr ? COUNTRY_AR[c] ?? c : isId ? COUNTRY_ID[c] ?? c : de(c));
  // Once she has picked a country herself, a late-arriving profile must not
  // yank the page out from under her.
  const pickedByVisitor = useRef(false);

  const handleCountryChange = (country: string) => {
    pickedByVisitor.current = true;
    setSelectedCountry(country);
    setActiveTier(tierForCountry(country));
  };

  // Seeded, not awaited: the page has already rendered on the timezone's
  // country by the time this resolves.
  //
  // Both reads check `error`, and neither changes the page when one fails. A
  // rejected request returns a null `data`, which the optional chain below
  // would read as "no country on file" -- indistinguishable from a profile
  // that really has none, and the page would silently keep pricing in whatever
  // it had. The timezone seed is already on screen by this point and is the
  // better answer than a wrong one.
  useEffect(() => {
    let cancelled = false;

    const seedFromProfile = async () => {
      // A time zone that names no priced country: ask the IP before settling on Egypt.
      const ip = visitorCountry() ? "" : await ipCountry();
      if (!cancelled && !pickedByVisitor.current && tierForCountry(ip)) {
        setSelectedCountry(ip);
        setActiveTier(tierForCountry(ip));
      }

      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) return;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("country")
        .eq("user_id", session.user.id)
        .maybeSingle();

      if (profileError) {
        console.error("pricing: could not read profile country:", profileError.message);
        return;
      }

      const stored = (profile as any)?.country;
      if (!stored && ip) return;
      const country = seedCountry(stored);
      if (cancelled || pickedByVisitor.current) return;
      setSelectedCountry(country);
      setActiveTier(tierForCountry(country));
    };

    seedFromProfile();
    return () => { cancelled = true; };
  }, []);

  // Anchors cost per month. Reframes "$70 for 3 months" as "$23/mo" which
  // reads closer to a streaming sub than an upfront fee.
  const derivePerMonth = (price: { duration: string; usd?: number; local?: number; currency?: string }): string => {
    const months = /^(\d+)/.exec(price.duration)?.[1];
    const n = months ? parseInt(months, 10) : 1;
    if (n <= 1) return "";
    if (price.local && price.currency && price.currency !== "USD") {
      const per = tidy(price.local / n);
      return isAr
        ? `${arNumber(per)} ${CURRENCY_AR[price.currency] ?? price.currency} شهريًا`
        : isId
        ? `${per.toLocaleString()} ${price.currency}/bln`
        : deT`${per.toLocaleString()} ${price.currency}/mo`;
    }
    const usd = price.usd ?? price.local;
    if (usd) {
      return isAr
        ? `${toArabicDigits(Math.round(usd / n))} دولار شهريًا`
        : isId
        ? `$${Math.round(usd / n)}/bln`
        : deT`$${Math.round(usd / n)}/mo`;
    }
    return "";
  };

  // Main row price. English keeps "3,300 EGP" / "$25"; Arabic reads the same
  // way as the per-month line under it: Arabic-Indic digits and the currency
  // name in Arabic ("٣٬٣٠٠ جنيه"), so the card is in one script.
  const formatMainPrice = (price: { usd?: number; local?: number; currency?: string }): string => {
    if (price.local && price.currency && price.currency !== "USD") {
      return isAr
        ? `${arNumber(price.local)} ${CURRENCY_AR[price.currency] ?? price.currency}`
        : `${price.local.toLocaleString()} ${price.currency}`;
    }
    return isAr ? `${arNumber(price.usd ?? price.local ?? 0)} دولار` : `$${price.usd ?? price.local}`;
  };

  const openFlexPaymentChat = (tierKey: TierKey, ct: ClassType) => {
    // The displayed tier name, never the internal key ("local"), so the
    // Arabic message stays in one language.
    const tierName = t("pricing", `tiers.${tierKey}.name`);
    const msg = isAr
      ? `مرحبًا، أودّ الاستفسار عن باقة ${ct === "group" ? "المجموعة" : "الحصص الخاصة"} (${tierName}). هل يمكن الدفع بالتقسيط أو بطريقة مرنة؟`
      : deT`Hi! I'm interested in the ${ct === "group" ? "Group" : "Private"} plan (${tierName}). Can we arrange flexible/installment payment?`;
    logLeadEvent({ source_type: "pricing", cta_label: "flex_payment_whatsapp", metadata: { tier: tierKey, classType: ct } });
    trackAndOpenWhatsApp(`${WHATSAPP_BASE}?text=${encodeURIComponent(msg)}`, { cta_label: "pricing_flex_payment" });
  };

  return (
    <section id="pricing" className="py-20 bg-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            {t("pricing", "badge")}
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("pricing", "title")}
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
            {t("pricing", "subtitle")}
          </p>

          <div className="max-w-sm mx-auto">
            <Select value={selectedCountry} onValueChange={handleCountryChange}>
              <SelectTrigger className="w-full text-base" aria-label={t("pricing", "selectCountry")}>
                <div className="flex items-center gap-2">
                  <KloverIcon name="sprout" className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder={t("pricing", "selectCountry")} />
                </div>
              </SelectTrigger>
              <SelectContent>
                {allCountries.map(({ country }) => (
                  <SelectItem key={country} value={country}>
                    {countryLabel(country)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-center mt-6">
            <div className="inline-flex rounded-lg bg-muted p-1">
              <button
                onClick={() => setClassType("group")}
                className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background px-5 py-2 rounded-md text-sm font-medium transition-colors ${
                  classType === "group"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("pricing", "groupClasses")}
              </button>
              <button
                onClick={() => setClassType("private")}
                className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background px-5 py-2 rounded-md text-sm font-medium transition-colors ${
                  classType === "private"
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {t("pricing", "privateClasses")}
              </button>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {tierKeys.map((tierKey) => {
            const isActive = activeTier === tierKey;
            const isDiscountedCountry = selectedCountry === discountCountries[tierKey];
            const tierT = (key: string) => {
              const val = t("pricing", `tiers.${tierKey}.${key}`);
              return val !== `tiers.${tierKey}.${key}` ? val : "";
            };
            // The Regional copy promises a Malaysia discount; only Malaysia
            // should read it.
            const description =
              tierKey === "regional" && selectedCountry !== discountCountries.regional
                ? tierT("description").replace(MALAYSIA_DISCOUNT_SENTENCE, "")
                : tierT("description");
            // Local currency belongs to the visitor's own tier only. Before
            // 23 Sep 2026 every card read the selected country's row, so a
            // visitor from Vietnam saw 1,016,000 VND on Local, Regional and
            // Global alike. The other two cards show their own USD price.
            // 28 Dec 2026 (Re): every country reads its own currency. This
            // replaces the 30 Sep rule of USD for all but Egypt.
            const localRows = tierForCountry(selectedCountry) === tierKey ? rowsFor(selectedCountry, classType) : undefined;

            return (
              <Card
                key={tierKey}
                className={`relative transition-all duration-500 ${
                  isActive
                    ? "border-2 border-primary scale-105 shadow-xl ring-2 ring-primary/20"
                    : activeTier
                    ? "opacity-90 border-border"
                    : "border-border hover:border-primary/50 hover:shadow-lg"
                }`}
              >
                <CardHeader className="text-center pt-6 pb-2">
                  {/* Badges live IN the header flow, not floated over the card's
                      top edge: three of them are wider than a card, so the old
                      absolute row wrapped "Most Popular" onto two lines and
                      spilled it over the tier icon. Here they wrap onto a second
                      centred row and push the icon down instead. Every badge is
                      whitespace-nowrap so no label ever breaks mid-phrase.
                      Text colours are checked: charcoal on yellow 15:1, white on
                      the --correct green 5.6:1 (the old green-500 was 2.3:1). */}
                  <div className="flex flex-wrap justify-center gap-1.5 mb-4">
                    <Badge
                      className={`${TAG} ${
                        isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {tierT("tagline") || tierKey}
                    </Badge>
                    {/* Most Popular: on local for discounted countries, on regional globally */}
                    {isDiscountedCountry && (
                      <Badge className={`${TAG} bg-foreground text-background`}>
                        <KloverIcon name="growth-chart" className="h-3 w-3 mr-1 fill-current" /> {tr("Most Popular", "الأكثر طلباً", "Paling Populer")}
                      </Badge>
                    )}
                    {isDiscountedCountry && (
                      <Badge className={`${TAG} bg-correct text-correct-foreground`}>
                        <KloverIcon name="lightbulb-sprout" className="h-3 w-3 mr-1" /> {tr("Discount!", "خصم!", "Diskon!")}
                      </Badge>
                    )}
                    {tierKey === "regional" && !isDiscountedCountry && isActive && (
                      <Badge className={`${TAG} bg-foreground text-background`}>
                        <KloverIcon name="growth-chart" className="h-3 w-3 mr-1 fill-current" /> {tr("Most Popular", "الأكثر طلباً", "Paling Populer")}
                      </Badge>
                    )}
                  </div>

                  <div className="flex justify-center mb-3">
                    <div
                      className={`p-3 rounded-full ${
                        isActive
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      } transition-colors`}
                    >
                      {tierIcons[tierKey]}
                    </div>
                  </div>
                  <CardTitle className="text-xl text-foreground">
                    {tierT("name") || tierKey}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">
                    {description}
                  </p>
                </CardHeader>

                <CardContent className="pt-4">
                  {tierT("discountLabel") && isDiscountedCountry && (
                    <div className="text-center mb-4">
                      <Badge variant="outline" className="text-xs">
                        {tierT("discountLabel")}
                      </Badge>
                    </div>
                  )}

                  <div className="space-y-3 mb-6">
                    {classType === "group" ? (
                      (localRows ?? tierPrices[tierKey]).map((price: any) => {
                        // 6 months is the cheapest per month in every tier (scan 27 Sep 2026).
                        const isBestValue = price.duration === "6 Months";
                        return (
                        <div
                          key={price.duration}
                          className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                            isActive && isBestValue
                              ? "bg-primary/15 border border-primary/40 ring-1 ring-primary/20"
                              : isActive ? "bg-correct/10 border border-correct/25" : "bg-muted/50"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-foreground text-sm">
                                {t("pricing", `durations.${price.duration}`) !== `durations.${price.duration}` ? t("pricing", `durations.${price.duration}`) : price.duration}
                              </p>
                              {isActive && isBestValue && (
                                <span className="text-[10px] font-bold text-primary-foreground bg-primary border border-charcoal/40 px-1.5 py-0.5 rounded-full leading-none">{tr("Best Value", "أفضل قيمة", "Nilai Terbaik")}</span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {t("pricing", `classes.${price.classes}`) !== `classes.${price.classes}` ? t("pricing", `classes.${price.classes}`) : price.classes}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg text-foreground">
                              {formatMainPrice(price)}
                            </p>
                            {price.charged && <p className="text-[11px] text-muted-foreground">{chargedText(price.charged, isAr, isId)}</p>}
                            {derivePerMonth(price) && (
                              <p className="text-[11px] text-correct font-semibold">
                                {derivePerMonth(price)}
                              </p>
                            )}
                          </div>
                        </div>
                        );
                      })
                    ) : (
                      (localRows ?? privatePrices[tierKey]).map((price: any) => {
                        // 6 months is the cheapest per month in every tier (scan 27 Sep 2026).
                        const isBestValue = price.duration === "6 Months";
                        return (
                        <div
                          key={`private-${price.duration}`}
                          className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                            isActive && isBestValue
                              ? "bg-primary/15 border border-primary/40 ring-1 ring-primary/20"
                              : isActive ? "bg-correct/10 border border-correct/25" : "bg-muted/50"
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-foreground text-sm">
                                {t("pricing", `durations.${price.duration}`) !== `durations.${price.duration}` ? t("pricing", `durations.${price.duration}`) : price.duration}
                              </p>
                              {isActive && isBestValue && (
                                <span className="text-[10px] font-bold text-primary-foreground bg-primary border border-charcoal/40 px-1.5 py-0.5 rounded-full leading-none">{tr("Best Value", "أفضل قيمة", "Nilai Terbaik")}</span>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {t("pricing", `classes.${price.classes}`) !== `classes.${price.classes}` ? t("pricing", `classes.${price.classes}`) : price.classes}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg text-foreground">
                              {formatMainPrice(price)}
                            </p>
                            {price.charged && <p className="text-[11px] text-muted-foreground">{chargedText(price.charged, isAr, isId)}</p>}
                            {derivePerMonth(price) && (
                              <p className="text-[11px] text-correct font-semibold">
                                {derivePerMonth(price)}
                              </p>
                            )}
                          </div>
                        </div>
                        );
                      })
                    )}
                  </div>

                  <ul className="space-y-2 mb-6">
                    {classType === "group" ? (
                      <>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                          {t("pricing", "groupBenefits.oncePerWeek")}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                          {t("pricing", "groupBenefits.groupEnvironment")}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                          {t("pricing", "groupBenefits.structuredCurriculum")}
                        </li>
                      </>
                    ) : (
                      <>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                          {t("pricing", "privateBenefits.privateSessions")}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                          {t("pricing", "privateBenefits.flexibleScheduling")}
                        </li>
                        <li className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                          {t("pricing", "privateBenefits.personalFeedback")}
                        </li>
                      </>
                    )}
                  </ul>

                  <div className="mb-6">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">
                      {t("pricing", "availableIn")}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {tierCountries[tierKey].map((c) => (
                        <span
                          key={c}
                          className={`text-xs px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                            selectedCountry === c
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-accent"
                          }`}
                          onClick={() => handleCountryChange(c)}
                        >
                          {countryLabel(c)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    {/* 24 Sep 2026: the "Limited spots this intake — enroll to
                        reserve yours" banner that sat here on the active tier is
                        gone. Nothing counts spots per intake, so it was urgency
                        with no fact under it. */}
                    <Button
                      className="w-full"
                      variant={isActive ? "default" : "outline"}
                      size="lg"
                      onClick={() => {
                        logLeadEvent({
                          source_type: "pricing",
                          cta_label: "tier_get_started",
                          metadata: { classType, country: selectedCountry || null },
                        });
                        const params = new URLSearchParams({
                          classType,
                          country: selectedCountry || "",
                        });
                        navigate(`/enroll-now?${params.toString()}`);
                      }}
                    >
                      {isActive ? t("pricing", "getStartedNow") : t("pricing", "getStarted")}
                    </Button>
                    <button
                      type="button"
                      onClick={() => openFlexPaymentChat(tierKey, classType)}
                      className="w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-foreground py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      <KloverIcon name="game-chat-smile" className="h-5 w-5" />
                      {tr("Flexible / installment payment? Chat with us", "الدفع بالتقسيط أو بمرونة؟ المراسلة عبر واتساب", "Pembayaran fleksibel / cicilan? Hubungi kami")}
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Trust strip */}
        <div className="mt-12 flex flex-wrap justify-center gap-6 text-center">
          <div className="flex flex-col items-center gap-1">
            <KloverIcon name="badge-blossom" className="h-10 w-10" />
            <p className="text-sm font-semibold text-foreground">{tr("Guarantee after the first paid class", "ضمان بعد أول حصة مدفوعة", "Garansi setelah kelas berbayar pertama")}</p>
            <p className="text-xs text-muted-foreground">{tr("Not happy after the first paid class? Refund or rebook.", "استرداد المبلغ أو إعادة الحجز عند عدم الرضا بعد أول حصة مدفوعة.", "Tidak puas setelah kelas berbayar pertama? Dana kembali atau jadwal ulang.")}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <KloverIcon name="growth-chart" className="h-10 w-10" />
            <p className="text-sm font-semibold text-foreground">{tr(deT`${RATING.value} ★ Google rating`, `تقييم ${toArabicDigits(RATING.value).replace(".", "٫")} على جوجل`, `${RATING.value} ★ rating Google`)}</p>
            <p className="text-xs text-muted-foreground">{tr(deT`From ${RATING.count} Google reviews`, `من ${toArabicDigits(RATING.count)} مراجعات جوجل`, `Dari ${RATING.count} ulasan Google`)}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <KloverIcon name="chat-annyeong" className="h-10 w-10" />
            {/* Verified facts only, the same ones MeetTeacher states. The old
                line claimed "TOPIK-certified", which is not one of them. */}
            <p className="text-sm font-semibold text-foreground">{tr("1:1 lessons in English", "الشرح بالعربية أو الإنجليزية", "Les 1:1 dalam bahasa Inggris")}</p>
            <p className="text-xs text-muted-foreground">{tr("Al-Alsun Korean graduate · 13 years teaching", "خريجة الألسن، قسم اللغة الكورية · ١٣ عامًا من التدريس", "Lulusan Al-Alsun jurusan Korea · 13 tahun mengajar")}</p>
          </div>
          <div className="flex flex-col items-center gap-1">
            <KloverIcon name="calendar-check" className="h-10 w-10" />
            <p className="text-sm font-semibold text-foreground">{tr("Secure Checkout", "دفع آمن", "Pembayaran Aman")}</p>
            <p className="text-xs text-muted-foreground">{tr("One-time payment · No auto-charge", "دفع لمرة واحدة · دون خصم تلقائي", "Pembayaran sekali · Tanpa penagihan otomatis")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
