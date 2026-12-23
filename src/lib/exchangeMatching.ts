/**
 * Who a learner sees first in the Language Exchange deck.
 *
 * Until 23 Dec 2026 the deck only listed people whose languages complemented
 * the viewer's. Every real member then was an English speaker learning
 * Korean, so they were hidden from each other and saw only Re's own profiles.
 * People learning the same language are useful to each other too, as study
 * partners, so they now follow the true exchange pairs.
 */
export interface LanguagePair {
  native_languages: string[] | null;
  learning_languages: string[] | null;
}

export type MatchTier = 0 | 1 | 2 | 3 | 4;

const overlap = (a: string[] | null, b: string[] | null): string[] =>
  (a ?? []).filter((x) => (b ?? []).includes(x));

/** The languages both are learning. */
export const sharedLearning = (me: LanguagePair, other: LanguagePair): string[] =>
  overlap(me.learning_languages, other.learning_languages);

/** 0 two-way exchange, 1 they speak mine, 2 I speak theirs, 3 study partners, 4 nothing in common. */
export function matchTier(me: LanguagePair, other: LanguagePair): MatchTier {
  const theyTeach = overlap(other.native_languages, me.learning_languages).length > 0;
  const iTeach = overlap(me.native_languages, other.learning_languages).length > 0;
  if (theyTeach && iTeach) return 0;
  if (theyTeach) return 1;
  if (iTeach) return 2;
  return sharedLearning(me, other).length > 0 ? 3 : 4;
}

/**
 * Best tier first, order kept inside a tier. People with no language in common
 * appear only when there is nobody better, so the deck is never empty for nothing.
 */
export function rankDeck<T extends LanguagePair>(me: LanguagePair, people: T[]): T[] {
  const tiered = people.map((p, i) => ({ p, i, tier: matchTier(me, p) }));
  const useful = tiered.filter((x) => x.tier < 4);
  return (useful.length ? useful : tiered).sort((a, b) => a.tier - b.tier || a.i - b.i).map((x) => x.p);
}
