import { useState } from "react";

const KEY = "kl_exchange_card_variant_v2";

export type ExchangeCardVariant = "midnight" | "classic";

/**
 * 50/50 homepage entry-card colour test (23 Dec 2026, Re: only 5 of 171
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
 * Dashboard placement (compact=true) keeps the midnight look — it's a
 * first-impression question about the homepage door specifically.
 */
export function useExchangeCardVariant(): ExchangeCardVariant {
  // Picked synchronously, before the first render: the card logs its view on
  // mount, so a variant set later in an effect would be logged as the wrong one.
  const [variant] = useState<ExchangeCardVariant>(pickVariant);
  return variant;
}

function pickVariant(): ExchangeCardVariant {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "midnight" || stored === "classic") return stored;
    const picked: ExchangeCardVariant = Math.random() < 0.5 ? "midnight" : "classic";
    localStorage.setItem(KEY, picked);
    return picked;
  } catch {
    return "classic";
  }
}
