import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { MessageCircle } from "lucide-react";
import { ExchangeJourneyStrip } from "@/components/exchange/ExchangeJourney";
import { useExchangeCardVariant } from "@/hooks/useExchangeCardVariant";
import { dashEvent } from "@/lib/dashboardEvents";

interface ExchangeEntryCardProps {
  isAr: boolean;
  /** Bahasa (Indonesian/Malay) display mode. Optional, defaults to false. */
  isId?: boolean;
  /** Dashboard size: a shorter picture, same door — matches WorldEntryCard's own prop. */
  compact?: boolean;
}

const COPY = {
  en: {
    eyebrow: "New · PolyglotMatch by Klovers",
    titleLead: "Find a",
    titleAccent: "language exchange partner",
    line: "Match with a learner who shares your interests, pick a time that works for both of you, and start chatting right here on Klovers. Nothing to install.",
    cta: "Find a partner",
    note: "Free · learners show avatars, never photos.",
  },
  ar: {
    eyebrow: "جديد · PolyglotMatch من كلوفرز",
    titleLead: "ابحث عن",
    titleAccent: "شريك لتبادل اللغة",
    line: "تطابق مع متعلم يشاركك اهتماماتك، واختارا وقتًا يناسبكما، وابدآ المحادثة داخل كلوفرز. دون أي تطبيق آخر.",
    cta: "ابحث عن شريك",
    note: "مجانًا · صور افتراضية فقط، دون صور شخصية.",
  },
  id: {
    eyebrow: "Baru · PolyglotMatch dari Klovers",
    titleLead: "Cari",
    titleAccent: "teman pertukaran bahasa",
    line: "Dapatkan kecocokan dengan pelajar yang punya minat sama, pilih waktu yang cocok untuk kalian berdua, dan mulai mengobrol langsung di Klovers. Tanpa perlu memasang apa pun.",
    cta: "Cari teman",
    note: "Gratis · pelajar menampilkan avatar, bukan foto.",
  },
} as const;

/**
 * The door into the Language Exchange feature (/exchange) from the student
 * dashboard and the homepage — mirrors WorldEntryCard's shape (picture
 * left/top, copy + CTA right) so it reads as one family of "go do this next"
 * cards, not a page of unrelated widgets.
 *
 * The picture is a photo of Adam and Lina at a language-exchange meetup
 * (public/assets/exchange/exchange-meetup.webp, 18 Nov 2026), friends and
 * study companions per the story canon, never posed as a couple.
 *
 * 18 Nov 2026 (Re: "fix and must be merged") → 19 Nov 2026 (Re: "a fusion
 * between the polyglot colors and yellow"): the card carried PolyglotMatch's
 * own "Midnight" identity (near-black, pink/violet/cyan glow) fused with one
 * yellow badge/CTA, plus Lina, Adam and Cluby "continuing their journey"
 * (ExchangeJourneyStrip).
 *
 * 2 Dec 2026 (Re: only 5 of 171 accounts had made a profile; "جربي نسخة
 * بألوان كلوفرز العادية"): the homepage placement now tests that look
 * against a plain Klovers "classic" rendering — same copy, same photo, same
 * journey strip, charcoal/ivory/yellow instead of the midnight glow — split
 * 50/50 per browser via useExchangeCardVariant. The dashboard placement
 * (compact=true, students who are already signed in and already trust the
 * brand) is untouched and always classic, since the open question is purely
 * a first-impression one for a not-yet-convinced homepage visitor.
 */
export default function ExchangeEntryCard({ isAr, isId = false, compact = false }: ExchangeEntryCardProps) {
  const copy = COPY[isAr ? "ar" : isId ? "id" : "en"];
  const homeVariant = useExchangeCardVariant();
  const variant = compact ? "classic" : homeVariant;
  const classic = variant === "classic";
  const surface = compact ? "dashboard" : "home";
  const viewedRef = useRef(false);

  useEffect(() => {
    if (viewedRef.current) return;
    viewedRef.current = true;
    dashEvent({ name: "exchange_card_view", surface, variant });
    // Only fire once per mount; re-running on a later variant/surface change
    // (which never happens post-mount here) would double-count the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className={compact ? "" : "px-4 pb-12 pt-6 md:pb-16"} aria-labelledby="exchange-entry-title">
      <div
        className={
          classic
            ? "mx-auto max-w-6xl rounded-[24px] p-[2px]"
            : "pm-fuse mx-auto max-w-6xl rounded-[24px] p-[2px] shadow-[0_24px_50px_-26px_rgba(255,62,165,0.6)]"
        }
      >
        <div
          dir={isAr ? "rtl" : "ltr"}
          className={
            classic
              ? "relative grid overflow-hidden rounded-[22px] border border-border bg-charcoal text-ivory md:grid-cols-[1fr_1.1fr]"
              : "relative grid overflow-hidden rounded-[22px] bg-[#0C0A16] text-[#F3F1FA] md:grid-cols-[1fr_1.1fr]"
          }
        >
          {!classic && (
            <>
              <div className="pointer-events-none absolute -top-20 end-[-60px] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,62,165,0.35),transparent_70%)] blur-xl" />
              <div className="pointer-events-none absolute -bottom-24 start-[-40px] h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,230,0,0.22),transparent_70%)] blur-xl" />
            </>
          )}

          <div className={`relative flex flex-col justify-center gap-3 ${compact ? "p-5 md:p-6" : "p-6 md:p-8"}`}>
            <span
              className={
                classic
                  ? "inline-flex w-fit items-center gap-1.5 rounded-full bg-klovers-yellow px-3.5 py-1 text-[12px] font-bold text-charcoal"
                  : "inline-flex w-fit items-center gap-1.5 rounded-full bg-klovers-yellow px-3.5 py-1 text-[12px] font-bold text-charcoal"
              }
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.eyebrow}
            </span>
            <h2 id="exchange-entry-title" className="font-display text-2xl font-extrabold leading-tight md:text-3xl">
              {copy.titleLead}{" "}
              <span className={classic ? "text-klovers-yellow" : "pm-fuse-text"}>{copy.titleAccent}</span>
            </h2>
            <p className={classic ? "text-sm leading-relaxed text-ivory/80" : "text-sm leading-relaxed text-[#C3BEDB]"}>
              {copy.line}
            </p>
            {!compact && <ExchangeJourneyStrip isAr={isAr} isId={isId} tone={classic ? "classic" : "midnight"} />}
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/exchange/app"
                onClick={() => dashEvent({ name: "exchange_card_click", surface, variant })}
                className={
                  classic
                    ? "inline-flex min-h-11 items-center rounded-full border-2 border-klovers-yellow bg-klovers-yellow px-6 text-sm font-bold text-charcoal transition hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ivory"
                    : "pm-fuse-btn inline-flex min-h-11 items-center rounded-full px-6 text-sm font-extrabold transition hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-10px_rgba(255,62,165,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600]"
                }
              >
                {copy.cta}
              </Link>
              <span className={classic ? "text-xs text-ivory/70" : "text-xs text-[#A79FC9]"}>{copy.note}</span>
            </div>
          </div>

          <div className={`relative order-first overflow-hidden md:order-last ${compact ? "h-40" : "h-56"} md:h-auto md:min-h-[320px]`}>
            <img
              src="/assets/exchange/exchange-meetup.webp"
              alt={isAr ? "آدم ولينا وكلوبي مع أصدقاء جدد في لقاء تبادل لغة في مقهى في سول" : isId ? "Adam, Lina, dan Cluby bersama teman baru di pertemuan pertukaran bahasa di kafe Seoul" : "Adam, Lina and Cluby with new friends at a language-exchange meetup in a Seoul café"}
              width={1376}
              height={768}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div
              className={
                classic
                  ? "absolute inset-0 bg-gradient-to-t from-charcoal/70 via-transparent to-transparent md:bg-gradient-to-r md:rtl:bg-gradient-to-l md:from-charcoal/80 md:via-transparent"
                  : "absolute inset-0 bg-gradient-to-t from-[#0C0A16]/70 via-transparent to-transparent md:bg-gradient-to-r md:rtl:bg-gradient-to-l md:from-[#0C0A16]/80 md:via-transparent"
              }
            />
          </div>
        </div>
      </div>
    </section>
  );
}
