import { useMemo } from "react";
import { deT } from "@/i18n/deRuntime";
import { useLanguage } from "@/contexts/LanguageContext";
import { pickNextSlot, useUpcomingTrialSlots, viewerTimezone } from "@/hooks/useUpcomingTrialSlots";

/**
 * "Next class: Friday 8 January, 17:00, your time" (2 Jan 2027).
 *
 * In the 5 weeks to 2 Jan, 19 of 24 new accounts never booked the free class.
 * 15 of them came for the games and 1 ever opened the free-trial page. The
 * offers they did see said "free class" without saying when, so the real next
 * time is now part of the offer. Null while loading or with nothing open: no
 * time is shown rather than a guessed one.
 */
export function useNextFreeClass(): string | null {
  const { language } = useLanguage();
  const { slots } = useUpcomingTrialSlots();
  return useMemo(() => {
    const isAr = language === "ar";
    const tz = viewerTimezone();
    const next = pickNextSlot(slots, isAr, tz);
    if (!next) return null;
    const locale = isAr ? "ar-EG" : language === "id" ? "id-ID" : language === "de" ? "de-DE" : language === "zh" ? "zh-CN" : "en-US";
    const day = next.startsAt.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric", timeZone: tz });
    const time = next.startsAt.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", hour12: language !== "de" && language !== "zh", timeZone: tz });
    if (isAr) return `أقرب حصة: ${day}، ${time} بالتوقيت المحلي`;
    if (language === "id") return `Kelas berikutnya: ${day}, ${time} waktumu`;
    return deT`Next class: ${day}, ${time}, your time`;
  }, [slots, language]);
}

/** Straight to the times when there is one to show, else to the page that explains the class. */
export const freeClassHref = (next: string | null) => (next ? "/trial-booking" : "/free-trial");

const NextFreeClassTime = ({ className = "text-sm font-semibold text-foreground" }: { className?: string }) => {
  const next = useNextFreeClass();
  return next ? <p className={className}>{next}</p> : null;
};

export default NextFreeClassTime;
