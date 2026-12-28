import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";
import { useEffect, useState } from "react";
import { WHATSAPP_NUMBER } from "@/lib/siteConfig";

/**
 * Shown only while Supabase refuses requests (16 Dec 2026: 402, plan quota).
 * It checks on each visit, so it disappears by itself once the service is back.
 * A good answer is remembered for ten minutes: asking again on every page
 * opened was the most frequent request on the site (24 Dec 2026).
 */
const OK_KEY = "klovers_service_ok_at";
const OK_FOR_MS = 10 * 60_000;

const ServiceDownBanner = () => {
  useLanguage(); // render again once the reader's language table has loaded
  const [down, setDown] = useState(false);

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key || import.meta.env.MODE === "test") return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(OK_KEY) ?? 0) < OK_FOR_MS) return;
    } catch { /* storage blocked: just ask */ }
    fetch(`${url}/auth/v1/health`, { headers: { apikey: key }, cache: "no-store" })
      .then((res) => {
        setDown(res.status === 402);
        try { if (res.status < 500 && res.status !== 402) sessionStorage.setItem(OK_KEY, String(Date.now())); } catch { /* storage blocked */ }
      })
      // A refused request may carry no CORS headers, which surfaces as a failed fetch.
      .catch(() => setDown(navigator.onLine));
  }, []);

  if (!down) return null;

  // Only the visitor's language, never both (Re's rule, 10 Dec 2026).
  const isAr = document.documentElement.lang === "ar";
  const message = encodeURIComponent(isAr ? "مرحبًا، أريد الحجز أو الاستفسار عن حصتي." : de("Hi, I want to book or ask about my class."));

  return (
    <div role="alert" className="fixed inset-x-3 top-20 z-[60] mx-auto max-w-md rounded-2xl border-2 border-charcoal bg-klovers-yellow p-4 text-center text-sm font-semibold text-[#2E2E2E] shadow-lg">
      <p dir={isAr ? "rtl" : "ltr"}>
        {isAr
          ? "التسجيل وتسجيل الدخول متوقفان مؤقتًا. للحجز أو لمعرفة رابط الحصة، يمكن التواصل معنا على واتساب."
          : de("Sign up and login are paused for now. Message us on WhatsApp to book or get your class link.")}
      </p>
      <div className="mt-3 flex justify-center gap-2">
        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#2E2E2E] px-4 py-2 text-white">{isAr ? "واتساب" : de("WhatsApp")}</a>
        <button type="button" onClick={() => setDown(false)} className="rounded-full border-2 border-[#2E2E2E] px-4 py-2">{isAr ? "إغلاق" : de("Close")}</button>
      </div>
    </div>
  );
};

export default ServiceDownBanner;
