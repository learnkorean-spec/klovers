import { useLocation } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import { PAGE_FAQ_HEADING, pageFaq, type PageQA } from "../../scripts/lib/page-faqs.mjs";

/** The questions themselves. They take the colours of the page around them. */
export const FaqList = ({ items, lang }: { items: PageQA[]; lang: "en" | "ar" }) => (
  <section dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} aria-labelledby="page-faq-heading">
    <h2 id="page-faq-heading" className="text-2xl font-bold">{PAGE_FAQ_HEADING[lang]}</h2>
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
 * path. English and Arabic only: in Indonesian and German the block stays out, so languages never mix.
 */
export default function PageFaq() {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  if (language !== "en" && language !== "ar") return null;
  const items = pageFaq(pathname.replace(/^\/ar(?=\/)/, "").replace(/\/$/, ""), language);
  if (!items) return null;
  return (
    <div className="border-t border-border bg-background text-foreground">
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <FaqList items={items} lang={language} />
      </div>
    </div>
  );
}
