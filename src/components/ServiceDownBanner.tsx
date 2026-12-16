import { useEffect, useState } from "react";
import { WHATSAPP_NUMBER } from "@/lib/siteConfig";

/**
 * Shown only while Supabase refuses requests (16 Dec 2026: 402, plan quota).
 * It checks on each visit, so it disappears by itself once the service is back.
 */
const ServiceDownBanner = () => {
  const [down, setDown] = useState(false);

  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key || import.meta.env.MODE === "test") return;
    fetch(`${url}/auth/v1/health`, { headers: { apikey: key }, cache: "no-store" })
      .then((res) => setDown(res.status === 402))
      // A refused request may carry no CORS headers, which surfaces as a failed fetch.
      .catch(() => setDown(navigator.onLine));
  }, []);

  if (!down) return null;

  const message = encodeURIComponent("مرحباً، أريد الحجز أو الاستفسار عن حصتي.");

  return (
    <div role="alert" className="fixed inset-x-3 top-20 z-[60] mx-auto max-w-md rounded-2xl border-2 border-charcoal bg-klovers-yellow p-4 text-center text-sm font-semibold text-[#2E2E2E] shadow-lg">
      <p dir="rtl">التسجيل وتسجيل الدخول متوقفان مؤقتاً. للحجز أو لمعرفة رابط حصتك تواصل معنا على واتساب.</p>
      <p dir="ltr" className="mt-1">Sign up and login are paused for now. Message us on WhatsApp to book or get your class link.</p>
      <div className="mt-3 flex justify-center gap-2">
        <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${message}`} target="_blank" rel="noreferrer" className="rounded-full bg-[#2E2E2E] px-4 py-2 text-white">واتساب · WhatsApp</a>
        <button type="button" onClick={() => setDown(false)} className="rounded-full border-2 border-[#2E2E2E] px-4 py-2">إغلاق · Close</button>
      </div>
    </div>
  );
};

export default ServiceDownBanner;
