import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import KloverIcon from "@/components/KloverIcon";
import { normalizeCountry, tierCountries, type TierKey, type ClassType } from "@/lib/stripePrices";
import { toArabicDigits } from "@/lib/trustFigures";

/**
 * Buda (Hungarian) pricing, in the same card design as the Klovers pricing page
 * (PricingSection). Re, 17 Dec 2026: add Egyptian pound prices here in that style.
 * Egypt reads EGP, every other country reads USD (the site rule of 30 Sep 2026).
 * Only the monthly plan exists for Hungarian, so there is one row per card.
 */
export const HUNGARIAN_EGP: Record<ClassType, number> = { group: 1750, private: 3250 };

export const HUNGARIAN_USD: Record<TierKey, Record<ClassType, number>> = {
  local: { group: 32, private: 60 },
  regional: { group: 40, private: 80 },
  global: { group: 60, private: 120 },
};

const TIERS: TierKey[] = ["local", "regional", "global"];

const TIER_TEXT = {
  local: {
    icon: "growth-chart", tag: ["Price group 1", "فئة السعر ١"], name: ["Egypt & Nearby Prices", "أسعار مصر والمنطقة"],
    desc: ["The price for Egypt and nearby countries. Same classes, same teacher.", "سعر مصر والدول القريبة. نفس الحصص ونفس المدرّسة."],
  },
  regional: {
    icon: "globe-plane", tag: ["Price group 2", "فئة السعر ٢"], name: ["Regional Prices", "الأسعار الإقليمية"],
    desc: ["The price for this group of countries. Same classes, same teacher.", "سعر هذه المجموعة من الدول. نفس الحصص ونفس المدرّسة."],
  },
  global: {
    icon: "game-crown", tag: ["Price group 3", "فئة السعر ٣"], name: ["International Prices", "الأسعار الدولية"],
    desc: ["The price for the Gulf, Europe, the Americas and East Asia. Same classes, same teacher.", "سعر الخليج وأوروبا والأمريكتين وشرق آسيا. نفس الحصص ونفس المدرّسة."],
  },
} as const;

const COUNTRY_AR: Record<string, string> = {"Egypt":"مصر","Morocco":"المغرب","Tunisia":"تونس","Algeria":"الجزائر","Libya":"ليبيا","Jordan":"الأردن","Lebanon":"لبنان","Iraq":"العراق","Syria":"سوريا","Sudan":"السودان","Yemen":"اليمن","Malaysia":"ماليزيا","Indonesia":"إندونيسيا","Thailand":"تايلاند","Vietnam":"فيتنام","Philippines":"الفلبين","India":"الهند","Pakistan":"باكستان","Brazil":"البرازيل","Mexico":"المكسيك","Colombia":"كولومبيا","Argentina":"الأرجنتين","Turkey":"تركيا","UAE":"الإمارات","Saudi Arabia":"السعودية","Qatar":"قطر","Bahrain":"البحرين","Oman":"عُمان","Kuwait":"الكويت","United States":"الولايات المتحدة","United Kingdom":"المملكة المتحدة","Germany":"ألمانيا","France":"فرنسا","Canada":"كندا","Australia":"أستراليا","Japan":"اليابان","South Korea":"كوريا الجنوبية","China":"الصين"};

const tierFor = (country: string): TierKey | null =>
  TIERS.find((t) => tierCountries[t].includes(country)) ?? null;

const seedCountry = (): string => {
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* no timezone */ }
  return normalizeCountry("", tz) || "Egypt";
};

interface Props {
  tr: (en: string, ar: string) => string;
  id?: string;
  background?: string;
  ink: string;
  headingStyle?: React.CSSProperties;
  trialHref?: string;
  /** Where "Start classes now" goes (19 Dec 2026: most people want to start directly, trial is a separate path). */
  startHref?: string;
}

const HungarianPricing = ({ tr, id, background, ink, headingStyle, trialHref = "#trial", startHref = "#start" }: Props) => {
  const [country, setCountry] = useState(seedCountry);
  const [classType, setClassType] = useState<ClassType>("group");
  const isAr = tr("en", "ar") === "ar";
  const countryLabel = (c: string) => (isAr ? COUNTRY_AR[c] ?? c : c);
  const activeTier = tierFor(country);
  const countries = TIERS.flatMap((t) => tierCountries[t]).sort((a, b) => a.localeCompare(b));

  const priceText = (tier: TierKey) => {
    // EGP belongs to Egypt's own card only; the other cards stay in USD.
    if (tier === "local" && country === "Egypt") {
      const n = HUNGARIAN_EGP[classType].toLocaleString("en-US");
      return isAr ? `${toArabicDigits(n).replace(/,/g, "٬")} جنيه` : `${n} EGP`;
    }
    const usd = HUNGARIAN_USD[tier][classType];
    return isAr ? `${toArabicDigits(usd)} دولار` : `$${usd}`;
  };

  const benefits = classType === "group"
    ? [tr("One class a week", "حصة كل أسبوع"), tr("Learn with others at your level", "تتعلم مع آخرين في مستواك"), tr("Explained in Arabic or English", "الشرح بالعربية أو الإنجليزية")]
    : [tr("One-to-one classes", "حصص فردية"), tr("Choose your days and times", "تختار الأيام والمواعيد"), tr("Explained in Arabic or English", "الشرح بالعربية أو الإنجليزية")];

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
            {tr("Priced by country. 4 classes a month, billed monthly.", "السعر حسب البلد. ٤ حصص في الشهر، والدفع شهريًا.")}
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {TIERS.map((tier) => {
            const active = activeTier === tier;
            const text = TIER_TEXT[tier];
            return (
              <Card
                key={tier}
                data-testid={`tier-${tier}`}
                className={`relative transition-all duration-500 ${
                  active ? "border-2 border-primary lg:scale-105 shadow-xl ring-2 ring-primary/20" : "opacity-90 border-border"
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
                  <div className={`flex items-center justify-between p-3 mb-6 rounded-lg ${active ? "bg-correct/10 border border-correct/25" : "bg-muted/50"}`}>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{tr("1 Month", "شهر واحد")}</p>
                      <p className="text-xs text-muted-foreground">{tr("4 classes", "٤ حصص")}</p>
                    </div>
                    <p className="font-bold text-lg text-foreground">{priceText(tier)}</p>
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
                    <a href={startHref}>{tr("Start classes now", "ابدأ الحصص الآن")}</a>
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

export default HungarianPricing;
