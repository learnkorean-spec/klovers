import { de, deT } from "@/i18n/deRuntime";
import { COUNTRY_AR } from "@/lib/priceCountry";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ipCountry } from "@/hooks/useVisitorCountry";
import { localPriceText, visitorCountry } from "@/lib/localPrice";
import { durationsFor, packagePrice, type PackageCourse, type PackagePrice } from "@/lib/coursePackages";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import KloverIcon from "@/components/KloverIcon";
import { tierCountries, DURATION_CLASSES, type Duration, type TierKey, type ClassType } from "@/lib/stripePrices";
import { toArabicDigits } from "@/lib/trustFigures";

/**
 * Prices of the Hungarian, English and Arabic courses, in the same card design
 * as the Korean pricing page (PricingSection). It began as Hungarian only
 * (17 Dec 2026); since 24 Dec 2026 every course uses it, so each visitor picks
 * a country and sees the same amounts the enrol page charges
 * (coursePackages.ts). Egypt reads EGP; every other visitor reads their own
 * currency on their own card, with the USD amount charged under it (28 Dec 2026).
 */
const TIERS: TierKey[] = ["local", "regional", "global"];

const TIER_TEXT = {
  local: {
    icon: "growth-chart", tag: ["Price group 1", "فئة السعر ١"], name: ["Egypt, Nearby & Asia Prices", "أسعار مصر والمنطقة وآسيا"],
    desc: ["The price for Egypt, nearby countries and part of Asia. Same classes, same teacher.", "سعر مصر والدول القريبة وجزء من آسيا. نفس الحصص ونفس المدرّسة."],
  },
  regional: {
    icon: "globe-plane", tag: ["Price group 2", "فئة السعر ٢"], name: ["Regional Prices", "الأسعار الإقليمية"],
    desc: ["The price for this group of countries. Same classes, same teacher.", "سعر هذه المجموعة من الدول. نفس الحصص ونفس المدرّسة."],
  },
  global: {
    icon: "game-crown", tag: ["Price group 3", "فئة السعر ٣"], name: ["International Prices", "الأسعار الدولية"],
    desc: ["The price for the Gulf, Europe, the US, Canada, Australia, Japan and Korea. Same classes, same teacher.", "سعر الخليج وأوروبا وأمريكا وكندا وأستراليا واليابان وكوريا. نفس الحصص ونفس المدرّسة."],
  },
} as const;


const tierFor = (country: string): TierKey | null =>
  TIERS.find((t) => tierCountries[t].includes(country)) ?? null;

const seedCountry = (): string => visitorCountry() || "Egypt";

interface Props {
  tr: (en: string, ar: string) => string;
  course?: PackageCourse;
  id?: string;
  background?: string;
  ink: string;
  headingStyle?: React.CSSProperties;
  trialHref?: string;
  /** Where "Start classes now" goes (19 Dec 2026: most people want to start directly, trial is a separate path). */
  startHref?: string;
}

const CoursePricing = ({ tr, course = "hungarian", id, background, ink, headingStyle, trialHref = "#trial", startHref = "#start" }: Props) => {
  const [country, setSeeded] = useState(seedCountry);
  const picked = useRef(false);
  const setCountry = (c: string) => { picked.current = true; setSeeded(c); };
  // A time zone that names no priced country: the IP address decides, not Egypt.
  useEffect(() => {
    if (visitorCountry()) return;
    let live = true;
    void ipCountry().then((c) => { if (live && !picked.current && tierFor(c)) setSeeded(c); });
    return () => { live = false; };
  }, []);
  const [classType, setClassType] = useState<ClassType>("group");
  const isAr = tr("en", "ar") === "ar";
  const countryLabel = (c: string) => (isAr ? COUNTRY_AR[c] ?? c : de(c));
  const activeTier = tierFor(country);
  const countries = TIERS.flatMap((t) => tierCountries[t]).sort((a, b) => a.localeCompare(b));

  const money = (p: PackagePrice) =>
    p.currency === "EGP"
      // toLocaleString first: Arabic digits with the Arabic thousands mark.
      ? (isAr ? `${toArabicDigits(p.amount.toLocaleString("en-US")).replace(/,/g, "٬")} جنيه` : deT`${p.amount.toLocaleString("en-US")} EGP`)
      : (isAr ? `${toArabicDigits(p.amount)} دولار` : `$${p.amount}`);
  // Local currency belongs to the visitor's own card only; the others stay in USD, so a
  // card is priced for the visitor's country or for the first one listed on it.
  const priceText = (tier: TierKey, months: Duration) => {
    const c = tierFor(country) === tier ? country : tierCountries[tier].find((x) => x !== "Egypt") ?? "";
    const p = packagePrice(course, classType, months, c);
    return p ? money(p) : "";
  };
  const localText = (tier: TierKey, months: Duration) => {
    const p = activeTier === tier ? packagePrice(course, classType, months, country) : null;
    return p ? localPriceText(p, country, isAr, true) : null;
  };
  const chargedText = (tier: TierKey, months: Duration) => {
    const p = packagePrice(course, classType, months, country);
    return p ? tr(deT`Charged as $${p.amount}`, `الدفع: ${priceText(tier, months)}`) : "";
  };
  const monthsText = (m: Duration) =>
    m === 1 ? tr("1 Month", "شهر واحد") : tr(deT`${m} Months`, `${toArabicDigits(m)} أشهر`);
  const classesText = (n: number) => tr(deT`${n} classes`, `${toArabicDigits(n)} ${n <= 10 ? "حصص" : "حصة"}`);

  const explained = course === "arabic"
    ? tr("Explained in English", "الشرح بالإنجليزية")
    : tr("Explained in Arabic or English", "الشرح بالعربية أو الإنجليزية");
  const benefits = classType === "group"
    ? [tr("One class a week", "حصة كل أسبوع"), tr("Learn with others at your level", "تتعلم مع آخرين في مستواك"), explained]
    : [tr("One-to-one classes", "حصص فردية"), tr("Choose your days and times", "تختار الأيام والمواعيد"), explained];

  const toggle = (value: ClassType, label: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={classType === value}
      onClick={() => setClassType(value)}
      className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring px-5 py-2 rounded-md text-sm font-medium transition-colors ${
        classType === value ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
      }`}
    >
      {label}
    </button>
  );

  return (
    <section id={id} className="py-20 border-b scroll-mt-24" style={background ? { backgroundColor: background } : undefined}>
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4" style={{ ...headingStyle, color: ink }}>
            {tr("Pricing", "الأسعار")}
          </h2>
          <p className="max-w-2xl mx-auto mb-8 text-sm" style={{ color: `${ink}99` }}>
            {durationsFor(course).length === 1
              ? tr("Priced by country. 4 classes a month, billed monthly.", "السعر حسب البلد. ٤ حصص في الشهر، والدفع شهريًا.")
              : tr("Priced by country. 4 classes a month: pay for 1, 3 or 6 months.", "السعر حسب البلد. ٤ حصص في الشهر: الدفع لشهر أو ٣ أو ٦ أشهر.")}
          </p>
          <div className="max-w-sm mx-auto">
            <Select value={country} onValueChange={setCountry}>
              <SelectTrigger className="w-full text-base" aria-label={tr("Select your country", "اختر بلدك")}>
                <div className="flex items-center gap-2">
                  <KloverIcon name="sprout" className="h-4 w-4 text-muted-foreground" />
                  <SelectValue />
                </div>
              </SelectTrigger>
              <SelectContent>
                {countries.map((c) => <SelectItem key={c} value={c}>{countryLabel(c)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-center mt-6">
            <div role="radiogroup" aria-label={tr("Class type", "نوع الحصة")} className="inline-flex rounded-lg bg-muted p-1">
              {toggle("group", tr("Group Classes", "حصص جماعية"))}
              {toggle("private", tr("Private Classes", "حصص خاصة"))}
            </div>
          </div>
        </div>

        {/* On a phone the visitor's own price comes first, not another country's. */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {TIERS.map((tier) => {
            const active = activeTier === tier;
            const text = TIER_TEXT[tier];
            return (
              <Card
                key={tier}
                data-testid={`tier-${tier}`}
                className={`relative transition-all duration-500 ${
                  active ? "order-first lg:order-none border-2 border-primary lg:scale-105 shadow-xl ring-2 ring-primary/20" : "opacity-90 border-border"
                }`}
              >
                <CardHeader className="text-center pt-6 pb-2">
                  <div className="flex justify-center mb-4">
                    <Badge className={`whitespace-nowrap rounded-md border-0 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-none ${
                      active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                    }`}>
                      {tr(text.tag[0], text.tag[1])}
                    </Badge>
                  </div>
                  <div className="flex justify-center mb-3">
                    <div className={`p-3 rounded-full ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                      <KloverIcon name={text.icon} className="h-6 w-6" />
                    </div>
                  </div>
                  <CardTitle className="text-xl text-foreground">{tr(text.name[0], text.name[1])}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">{tr(text.desc[0], text.desc[1])}</p>
                </CardHeader>
                <CardContent className="pt-4">
                  <div className="mb-6 space-y-2">
                    {durationsFor(course).map((m) => (
                      <div key={m} className={`flex items-center justify-between p-3 rounded-lg ${active ? "bg-correct/10 border border-correct/25" : "bg-muted/50"}`}>
                        <div>
                          <p className="font-semibold text-foreground text-sm">{monthsText(m)}</p>
                          <p className="text-xs text-muted-foreground">{classesText(DURATION_CLASSES[m])}</p>
                        </div>
                        <div className="text-end">
                          <p className="font-bold text-lg text-foreground">{localText(tier, m) ?? priceText(tier, m)}</p>
                          {localText(tier, m) && <p className="text-xs text-muted-foreground">{chargedText(tier, m)}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                  <ul className="space-y-2 mb-6">
                    {benefits.map((b) => (
                      <li key={b} className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="h-2 w-2 shrink-0 rounded-full bg-klovers-green ring-1 ring-foreground/25" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="mb-6">
                    <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wide">{tr("Available in", "متاح في")}</p>
                    <div className="flex flex-wrap gap-1">
                      {tierCountries[tier].map((c) => (
                        <button
                          type="button"
                          key={c}
                          onClick={() => setCountry(c)}
                          className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                            country === c ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"
                          }`}
                        >
                          {countryLabel(c)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Button asChild className="w-full" variant={active ? "default" : "outline"}>
                    {startHref.startsWith("#")
                      ? <a href={startHref}>{tr("Start classes now", "ابدأ الحصص الآن")}</a>
                      : <Link to={isAr ? `/ar${startHref}` : startHref}>{tr("Start classes now", "ابدأ الحصص الآن")}</Link>}
                  </Button>
                  <a href={trialHref} className="mt-3 block text-center text-sm font-semibold underline text-foreground/70 hover:text-foreground">
                    {tr("Or try a free trial lesson first", "أو جرّب حصة تجريبية مجانية أولًا")}
                  </a>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default CoursePricing;
