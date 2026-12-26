import { de, deT } from "@/i18n/deRuntime";
import { useMemo, useState, useEffect } from "react";
import { TapCluby } from "@/components/TapCluby";
import { useSEO } from "@/hooks/useSEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import KloverIcon from "@/components/KloverIcon";
import { Input } from "@/components/ui/input";
import { trackAndOpenWhatsApp } from "@/lib/leadTracking";
import { withoutUnsupportedClaims } from "@/lib/trustFigures";

// Inject JSON-LD into document head
const FAQ_WA_EN = "https://wa.me/201010003084?text=Hi!%20I%20have%20a%20question%20about%20Klovers.";
const FAQ_WA_AR = `https://wa.me/201010003084?text=${encodeURIComponent("مرحبًا، لديّ سؤال عن كلوفرز.")}`;
const FAQSchemaScript = ({ schema }: { schema: object }) => {
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.textContent = JSON.stringify(schema);
    script.id = "faq-schema";
    document.head.appendChild(script);
    return () => { document.getElementById("faq-schema")?.remove(); };
  }, [schema]);
  return null;
};

const FAQPage = () => {
  const { t, tArray, language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  useSEO({
    title: isAr ? "الأسئلة الشائعة" : isId ? "FAQ Kelas Bahasa Korea: Level, Jadwal dan Pembayaran" : de("Korean Classes FAQ: Levels, Schedule and Payment"),
    description: isAr
      ? "إجابات عن تعلّم الكورية مع كلوفرز: الدورات، والمعلّمة، والمواعيد، وطرق الدفع."
      : isId
      ? "Ada pertanyaan tentang belajar bahasa Korea bersama Klovers? Temukan jawaban seputar kursus, pengajar, jadwal, dan pembayaran."
      : de("Got questions about learning Korean with Klovers? Find answers about courses, the teacher, scheduling, and payments."),
    canonical: "https://kloversegy.com/faq",
  });
  const faqs = tArray("faqPage", "items") as { question: string; answer: string; category?: string }[];
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // The TOPIK answer in translations.ts claims "high pass rates"; nothing
  // measures that. The answers shown (and the FAQPage JSON-LD built from
  // them) keep the TOPIK-prep wording and drop the claim - see
  // withoutUnsupportedClaims in @/lib/trustFigures.
  const shownFaqs = useMemo(
    () => faqs.map((f) => ({ ...f, answer: withoutUnsupportedClaims(f.answer) })),
    [faqs],
  );

  const categories = useMemo(() => {
    const cats = new Map<string, string>();
    const catLabels: Record<string, string> = {
      gettingStarted: t("faqPage", "categories.gettingStarted") || "Getting Started",
      classes: t("faqPage", "categories.classes") || "Classes",
      payment: t("faqPage", "categories.payment") || "Payment",
      progress: t("faqPage", "categories.progress") || "Progress",
    };
    shownFaqs.forEach(f => {
      if (f.category && !cats.has(f.category)) {
        cats.set(f.category, catLabels[f.category] || f.category);
      }
    });
    return cats;
  }, [shownFaqs, t]);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return shownFaqs.filter(f => {
      if (activeCategory && f.category !== activeCategory) return false;
      if (!q) return true;
      return f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q);
    });
  }, [shownFaqs, activeCategory, searchQuery]);

  // JSON-LD FAQ Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: shownFaqs.map(faq => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen">
      {/* Inject JSON-LD FAQ schema into head */}
      {typeof document !== "undefined" && <FAQSchemaScript schema={faqSchema} />}

      <Header />
      <main id="main-content" className="pt-16">
        <section className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <Badge variant="secondary" className="mb-4">
                {t("faqPage", "badge")}
              </Badge>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-foreground mb-4">
                {t("faqPage", "title")}
              </h1>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t("faqPage", "subtitle")}
              </p>
            </div>

            {/* Search */}
            <div className="relative max-w-md mx-auto mb-6">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" aria-hidden="true" />
              <Input
                type="search"
                aria-label={isAr ? "البحث في الأسئلة" : isId ? "Cari pertanyaan" : de("Search questions")}
                placeholder={isAr ? "البحث في الأسئلة…" : isId ? "Cari pertanyaan…" : de("Search questions...")}
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="ps-9 pe-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label={isAr ? "مسح البحث" : isId ? "Hapus pencarian" : de("Clear search")}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Category filters */}
            {categories.size > 0 && (
              <div className="flex flex-wrap justify-center gap-2 mb-10">
                <Button
                  variant={activeCategory === null ? "default" : "outline"}
                  size="sm"
                  onClick={() => setActiveCategory(null)}
                >
                  {isAr ? "الكل" : isId ? "Semua" : de("All")}
                </Button>
                {Array.from(categories).map(([key, label]) => (
                  <Button
                    key={key}
                    variant={activeCategory === key ? "default" : "outline"}
                    size="sm"
                    onClick={() => setActiveCategory(key)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            <div className="max-w-3xl mx-auto">
              {filteredFaqs.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <p className="font-medium">{isAr ? `لا نتائج لـ «${searchQuery}»` : isId ? `Tidak ada hasil untuk "${searchQuery}"` : deT`No results for "${searchQuery}"`}</p>
                  <button onClick={() => { setSearchQuery(""); setActiveCategory(null); }} className="mt-2 text-sm font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:decoration-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background">
                    {isAr ? "مسح البحث" : isId ? "Hapus pencarian" : de("Clear search")}
                  </button>
                </div>
              ) : (
                <Accordion type="single" collapsible className="w-full">
                  {filteredFaqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="gap-3 text-start text-foreground hover:text-foreground/80">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-start text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>

            {/* CTA Section */}
            <div className="max-w-2xl mx-auto mt-16 text-center p-8 rounded-2xl bg-card border">
              <TapCluby
                src="/assets/cluby/cluby-wave.webp"
                alt={isAr ? "كلوبي يلوّح بالتحية" : isId ? "Cluby melambaikan tangan" : de("Cluby waving hello")}
                width={314}
                height={440}
                loading="lazy"
                decoding="async"
                wrapperClassName="mx-auto mb-4"
                className="h-24 w-auto object-contain"
              />
              <h2 className="text-2xl font-bold text-foreground mb-2">
                {t("faqPage", "ctaTitle")}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t("faqPage", "ctaText")}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button variant="outline" asChild>
                  <a href={isAr ? FAQ_WA_AR : FAQ_WA_EN} onClick={(e) => { e.preventDefault(); trackAndOpenWhatsApp(isAr ? FAQ_WA_AR : FAQ_WA_EN, { cta_label: "faq_contact" }); }} target="_blank" rel="noopener noreferrer">
                    <KloverIcon name="game-chat-smile" className="me-2 h-5 w-5" />
                    {isAr ? "واتساب" : isId ? "WhatsApp" : de("WhatsApp")}
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="https://t.me/+Fu5T7d4wLMsxNDY9" target="_blank" rel="noopener noreferrer">
                    <KloverIcon name="game-hello-bubble" className="me-2 h-5 w-5" />
                    {isAr ? "تيليجرام" : isId ? "Telegram" : de("Telegram")}
                  </a>
                </Button>
                <Button asChild>
                  <Link to="/enroll-now">
                    {t("faqPage", "ctaEnroll")}
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default FAQPage;
