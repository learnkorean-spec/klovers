import { useEffect, useState } from "react";

const KEY = "kl_exchange_card_variant_v1";

export type ExchangeCardVariant = "midnight" | "classic";

/**
 * 50/50 homepage entry-card colour test (2 Dec 2026, Re: only 5 of 171
 * accounts had made an Exchange profile — one theory was that the card's own
 * "midnight" PolyglotMatch look, a dark pink/violet glow with nothing else
 * like it on the site, reads as a different, unrelated app and holds people
 * back rather than drawing them in).
 *
 * "classic" is the same copy, same photo, same journey strip, in plain
 * Klovers charcoal/ivory/yellow (WorldEntryCard's own palette) instead.
 * Picked once per browser and kept in localStorage, so a returning visitor
 * always sees the same one — this is a stable coin flip, not a server-side
 * experiment. Read exchange_card_view/exchange_card_click (dashboardEvents.ts)
 * against exchange_profiles.created_at to see which variant actually gets
 * more people to make a profile, then keep that one and delete the other.
 *
 * Dashboard placement (compact=true) is untouched by this — it's a
 * first-impression question about the homepage door specifically.
 */
export function useExchangeCardVariant(): ExchangeCardVariant {
  const [variant, setVariant] = useState<ExchangeCardVariant>("classic");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(KEY);
      if (stored === "midnight" || stored === "classic") {
        setVariant(stored);
        return;
      }
      const picked: ExchangeCardVariant = Math.random() < 0.5 ? "midnight" : "classic";
      localStorage.setItem(KEY, picked);
      setVariant(picked);
    } catch {
      /* no storage available — "classic" default stands */
    }
  }, []);

  return variant;
}
