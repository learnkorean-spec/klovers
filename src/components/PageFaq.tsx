import { de, deDeep, isFlatLanguage } from "@/i18n/deRuntime";
import { useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { PAGE_FAQ_HEADING, pageFaq, type PageQA } from "../../scripts/lib/page-faqs.mjs";

/** The questions themselves. They take the colours of the page around them. */
export const FaqList = ({ items, lang }: { items: PageQA[]; lang: "en" | "ar" }) => (
  <section dir={lang === "ar" ? "rtl" : "ltr"} lang={lang === "ar" ? "ar" : undefined} aria-labelledby="page-faq-heading">
    <h2 id="page-faq-heading" className="text-2xl font-bold">{de(PAGE_FAQ_HEADING[lang])}</h2>
    {items.map(({ q, a }) => (
      <div key={q} className="mt-5">
        <h3 className="text-lg font-bold">{q}</h3>
        <p className="mt-1 leading-relaxed">{a}</p>
      </div>
    ))}
  </section>
);

/**
 * The FAQ of the current page, shown above the footer when scripts/lib/page-faqs.mjs has one for its
 * path. English and Arabic are written there, German and Chinese come from the flat tables. Indonesian has
 * no text yet, so the block stays out and languages never mix.
 */
export default function PageFaq() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  if (language !== "en" && language !== "ar" && !isFlatLanguage(language)) return null;
  const lang = language === "ar" ? "ar" : "en";
  const items = deDeep(pageFaq(pathname.replace(/^\/ar(?=\/)/, "").replace(/\/$/, ""), lang)) as PageQA[] | null;
  if (!items) return null;
  return (
    <div className="border-t border-border bg-background text-foreground">
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <FaqList items={items} lang={lang} />
      </div>
    </div>
  );
}
