import { de } from "@/i18n/deRuntime";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logGameEvent } from "@/lib/leadTracking";
import { freeClassHref, useNextFreeClass } from "@/components/NextFreeClassTime";

/**
 * The free-class offer at the end of a game (20 Dec 2026).
 *
 * Measured over the 30 days to 19 Dec: 106 sessions finished a game, 3
 * clicked this offer, 1 booked a trial. Played on the live site the same
 * night, three reasons showed up:
 *
 * 1. A guest's first completion opens the signup modal over the whole
 *    page, and the modal had no free-class option. 86 of 100 guests closed
 *    it. So the first offer a guest saw was "create an account", never the
 *    class.
 * 2. The banner sat below "Play again" with a gap: on a 1366x800 desktop its
 *    button was at y=795 (off screen), on a phone it was at the bottom edge
 *    under the WhatsApp button and the cookie bar.
 * 3. The Arabic button said "حجز مجانًا" (book, free) without saying what is
 *    booked, in a small grey box.
 *
 * So: the banner scrolls itself into view once nothing covers it, the
 * button says what it books and is full width on phones, the modal gets a
 * free-class link, and a view event shows how many players actually saw the
 * offer. Plain marketing copy, no characters or world content.
 *
 * 2 Jan 2027: seen by 44 sessions in 28 days, clicked by 4. Both offers now
 * name the next class in the player's own time and open the times directly.
 */

export type OfferPlacement = "banner" | "signup_nudge";

interface Copy {
  isAr: boolean;
  isId: boolean;
}

export const offerCopy = ({ isAr, isId }: Copy) => ({
  line: isAr
    ? "تريد أن تتعلم الكورية فعلًا؟ جرّب حصة أولى مجانية مع معلمة حقيقية."
    : isId
      ? "Mau benar-benar belajar bahasa Korea? Coba kelas pertama gratis bersama guru sungguhan."
      : de("Want to really learn Korean? Try a free first class with a real teacher."),
  button: isAr ? "احجز حصتك المجانية" : isId ? "Pesan kelas gratismu" : de("Book my free class"),
  nudgeLink: isAr
    ? "أو احجز حصة مجانية مع معلمة حقيقية"
    : isId
      ? "Atau pesan kelas gratis bersama guru sungguhan"
      : de("Or book a free class with a real teacher"),
  dismiss: isAr ? "إغلاق" : isId ? "Tutup" : de("Dismiss"),
});

const logClick = (gameId: string, placement: OfferPlacement) =>
  void logGameEvent({ source_type: "post_game_cta_clicked", cta_label: gameId, metadata: { placement } });

interface BannerProps extends Copy {
  gameId: string;
  /** False while something (the signup modal) covers the page. */
  canScroll: boolean;
  onDismiss: () => void;
}

export const PostGameFreeClassOffer = ({ gameId, isAr, isId, canScroll, onDismiss }: BannerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const scrolled = useRef(false);
  const viewed = useRef(false);
  const copy = offerCopy({ isAr, isId });
  const next = useNextFreeClass();

  useEffect(() => {
    if (!canScroll || scrolled.current) return;
    scrolled.current = true;
    // "nearest": moves only as far as needed, so the score card above stays
    // in view. scroll-mb-48 keeps the button clear of the floating WhatsApp
    // button and the cookie bar, which together cover the bottom ~190px of
    // a phone screen on a first visit.
    ref.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [canScroll]);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (viewed.current || !entries.some((e) => e.isIntersecting)) return;
        viewed.current = true;
        void logGameEvent({ source_type: "post_game_cta_viewed", cta_label: gameId, metadata: { placement: "banner" } });
        io.disconnect();
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [gameId]);

  return (
    <div
      ref={ref}
      data-testid="post-game-offer"
      className="mx-4 sm:mx-auto mt-4 max-w-2xl scroll-mb-48 rounded-2xl border-2 border-charcoal bg-card px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3"
    >
      <div className="text-center sm:text-start">
        <p className="text-sm font-semibold text-foreground">{copy.line}</p>
        {next && <p className="mt-1 text-sm text-muted-foreground">{next}</p>}
      </div>
      <div className="flex w-full sm:w-auto items-center gap-2 shrink-0">
        <Button asChild className="flex-1 sm:flex-none" onClick={() => logClick(gameId, "banner")}>
          <Link to={freeClassHref(next)}>{copy.button}</Link>
        </Button>
        <button
          type="button"
          onClick={onDismiss}
          aria-label={copy.dismiss}
          className="p-1.5 rounded-full hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};

/** The free-class way out of the guest signup modal. */
export const NudgeFreeClassLink = ({ gameId, isAr, isId }: Copy & { gameId: string }) => {
  const next = useNextFreeClass();
  return (
  <Link
    to={freeClassHref(next)}
    onClick={() => logClick(gameId, "signup_nudge")}
    className="block w-full text-center text-sm font-semibold text-foreground underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded"
  >
    {offerCopy({ isAr, isId }).nudgeLink}
    {next && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{next}</span>}
  </Link>
  );
};
