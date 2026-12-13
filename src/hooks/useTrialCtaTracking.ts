import { useEffect } from "react";
import { logEngagementEvent } from "@/lib/leadTracking";

/**
 * Voca / Buda / maktub: log one page view and every "Book a trial" click.
 *
 * Until 14 Dec 2026 none of these were tracked (only the WhatsApp tap inside the
 * booking widget was), so low numbers for the sister sites could not be read as
 * low interest or low traffic. These are engagement rows: lead_events only, no
 * pixel, so they never count as conversions (see EngagementEventType).
 *
 * One delegated listener catches every anchor that points at the trial section
 * (#trial or #trial-booking, with or without the page path in front), so a button
 * added later is tracked without touching this hook.
 */
export function useTrialCtaTracking(site: "voca" | "buda" | "maktub", surface: "landing" | "articles") {
  useEffect(() => {
    const label = (what: string) => `${site}_${surface}_${what}`;
    try {
      const key = `lang_pv_${label("view")}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        void logEngagementEvent({ source_type: "lang_sites", cta_label: label("view") });
      }
    } catch {
      void logEngagementEvent({ source_type: "lang_sites", cta_label: label("view") });
    }

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      const href = a?.getAttribute("href") ?? "";
      if (!/#trial(-booking)?$/.test(href)) return;
      try {
        void logEngagementEvent({ source_type: "lang_sites", cta_label: label("trial_click") });
      } catch {
        /* analytics never blocks */
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [site, surface]);
}
