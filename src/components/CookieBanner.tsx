import { de } from "@/i18n/deRuntime";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { readConsent, saveConsent, type ConsentChoice } from "@/lib/consent";
import { useBottomSlot } from "@/lib/bottomLayer";

/**
 * 24 Sep 2026: a real choice. Analytics (GA4 Consent Mode v2, Meta Pixel)
 * stay off until Accept; Decline is offered at the same size and weight.
 * There is no close button any more - closing used to count as accepting.
 *
 * 4 Oct 2026: it moved from the top of the viewport to the bottom.
 *
 * It was `fixed top-0 z-[150]`, and the header is `fixed top-0 z-50`, so the
 * notice painted over it: on desktop it covered the entire nav, and on a phone
 * it covered the logo and the first line of the h1 - the site introduced
 * itself by hiding its own name and headline until the visitor answered a
 * question about analytics. A bottom-anchored notice cannot do that, whatever
 * the viewport height.
 *
 * It also now claims a slot in src/lib/bottomLayer.ts, at the top of the
 * priority list. Four overlays already compete for the bottom of the screen
 * and the notice was not one of them; without the slot it would simply have
 * inherited the old pile-up problem at the other end of the screen.
 */
const CookieBanner = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";

  // Read synchronously. This was `useState(false)` plus a `useEffect`, which
  // painted the page once without the notice and then pushed it in - a layout
  // shift for something whose answer is already known on the first render.
  const [show, setShow] = useState(() => {
    try {
      return readConsent() === null;
    } catch {
      return false;
    }
  });

  // The admin panel is for staff, not visitors: the notice only covered the
  // bottom of the page (and the content under it) there.
  const { pathname } = useLocation();
  const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  const allowed = useBottomSlot("consent", show && !inAdmin);

  // The buttons call this. Store the choice (GA4 + Meta Pixel), then hide.
  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setShow(false);
  };

  // How much of the screen's bottom the notice really covers, for screens that
  // must keep their own buttons clear of it (KLOVERS World): --bottom-slot-h.
  const bar = useRef<HTMLDivElement>(null);
  const shown = show && allowed && !inAdmin;
  useEffect(() => {
    const el = bar.current;
    if (!shown || !el || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const measure = () => root.style.setProperty("--bottom-slot-h", `${Math.max(0, Math.round(window.innerHeight - el.getBoundingClientRect().top))}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      root.style.removeProperty("--bottom-slot-h");
    };
  }, [shown]);

  if (!shown) return null;

  return (
    <div
      ref={bar}
      role="region"
      aria-label={isAr ? "إشعار ملفات تعريف الارتباط" : isId ? "Pemberitahuan cookie" : de("Cookie notice")}
      dir={isAr ? "rtl" : "ltr"}
      className="klovers-consent fixed bottom-0 inset-x-0 z-[150] p-3 sm:p-4 pointer-events-none"
    >
      <div className="max-w-2xl mx-auto bg-card border border-border rounded-2xl shadow-2xl px-4 py-3 sm:px-5 sm:py-4 flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 pointer-events-auto">
        <p className="text-xs sm:text-sm text-muted-foreground flex-1 leading-snug sm:leading-relaxed">
          {isAr
            ? "نستخدم ملفات تعريف الارتباط للتحليلات لتحسين التجربة. القبول أو الرفض متاح، ويعمل الموقع بشكل طبيعي في الحالتين. التفاصيل في "
            : isId
              ? "Kami menggunakan cookie analitik untuk meningkatkan pengalamanmu. Kamu bisa menerima atau menolak, situs tetap berjalan normal di kedua pilihan. Lihat "
              : de("We use analytics cookies to improve your experience. You can accept or decline; the site works the same either way. See our ")}
          <a href="/privacy-policy" className="underline hover:text-foreground transition-colors">
            {isAr ? "سياسة الخصوصية" : isId ? "Kebijakan Privasi" : de("Privacy Policy")}
          </a>
          {isAr ? "." : "."}
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={() => choose("denied")}
            className="h-8 min-w-[5.5rem] text-xs font-semibold"
          >
            {isAr ? "رفض" : isId ? "Tolak" : de("Decline")}
          </Button>
          <Button
            size="sm"
            onClick={() => choose("granted")}
            className="h-8 min-w-[5.5rem] text-xs font-semibold"
          >
            {isAr ? "موافق" : isId ? "Terima" : de("Accept")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
