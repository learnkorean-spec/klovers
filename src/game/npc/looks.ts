import { PALETTE } from "../config/world";
import { AVATARS, type AvatarId } from "../player/characters";
import type { CastId } from "./cast";

/**
 * Who the world's people are: a face, an outfit, a skin tone and a few
 * colours, put together for each person from their id and never the same
 * twice in the whole world (Re, 15 Nov 2026: "do not repeat people").
 *
 * Faces and outfits are separate files (public/assets/world/people/v3, made
 * by scripts/world-people): every man shares one skeleton and every woman
 * another, so any face goes with any outfit of theirs. Each face also carries
 * four "how faces differ" shapes, so two people with the same hair are still
 * two people. Everyone in Korea looks Korean; the two learners are set apart
 * below (canon: "not_korean_and_not_asian").
 */
export const MEN = ["jun", "ho", "seok", "min", "tae", "gyu", "won", "han", "oh", "halab", "choi", "baek"] as const;
export const WOMEN = ["yuna", "sora", "hana", "jisoo", "nari", "eunji", "bora", "park", "suk", "mira", "halmo"] as const;
export const MEN_FITS = ["knit", "tweed", "vest", "jacket", "shirt", "track", "argyle", "linen", "hoodie", "suit", "white", "work", "denim"] as const;
export const WOMEN_FITS = ["skirt", "blazer", "cardi", "dress", "wrap", "blouse", "pants", "winter", "office", "cook", "pink"] as const;
export type Face = (typeof MEN)[number] | (typeof WOMEN)[number] | AvatarId;
export type Fit = (typeof MEN_FITS)[number] | (typeof WOMEN_FITS)[number] | AvatarId;

export interface PersonLook {
  female: boolean;
  face: Face;
  fit: Fit;
  /** Skin tone (sRGB). */
  tone: string;
  /** Colour of the upper / lower garment; left out, the cloth keeps its own. */
  top?: string;
  low?: string;
  /** The four face shapes, −1.6…1.6. */
  shape: [number, number, number, number];
  /** How much of a smile they carry at rest. */
  smile: number;
  /** Their height, against the models' own (≈1.82 m and ≈1.73 m in heels). */
  scale: number;
}

/**
 * The learners, from the canon (KLOVERS_WORLD.characters). Adam: wavy dark
 * brown hair, yellow tailored blazer, ivory tee and trousers, white shoes.
 * Lina: long wavy auburn hair, light freckles, ivory wrap top tied with a
 * yellow sash, yellow midi skirt, ivory shoes. Their faces and clothes are
 * theirs alone, painted into their files.
 */
export const LEARNERS: Record<AvatarId, PersonLook> = {
  adam: { female: false, face: "adam", fit: "adam", tone: AVATARS.adam.skin, shape: [0, 0, 0, 0], smile: 0.4, scale: 0.98 },
  lina: { female: true, face: "lina", fit: "lina", tone: AVATARS.lina.skin, shape: [0, 0, 0, 0], smile: 0.45, scale: 0.97 },
};

/** Korean skin tones, light to tan. */
export const TONES = ["#EFCDB2", "#E7C2A3", "#DEB593", "#D3A783", "#C89A75"] as const;

/**
 * Colours each outfit may also come in (undefined: as it was made). Soft, not
 * dark: most streets are half in shade, where black cloth turns a person into
 * a cut-out. Klovers yellow stays with the learners.
 */
const COLOURS: Partial<Record<Fit, (string | undefined)[]>> = {
  shirt: [undefined, "#E6E0D4", "#9DB08F", "#D2B08F"],
  hoodie: ["#7C93AD", "#A3AA78", "#B9A694", "#A8685C"],
  knit: [undefined, "#8FA383", "#7F96B2", "#B0705E"],
  track: [undefined, "#5F7FA6", "#6F8A66"],
  linen: [undefined, "#A9B7BE", "#C6AE90"],
  jacket: ["#A98660", "#7088A0", "#7F8F6C"],
  vest: [undefined, "#A3A88A"],
  denim: [undefined, "#93A5B8"],
  suit: ["#5E6B80", "#7A7268"],
  blazer: [undefined, "#B9C4CF", "#D6CAB4"],
  wrap: [undefined, "#B58C82", "#8FA39A"],
  pink: ["#D5DBE1", "#B7C3B0", undefined],
  blouse: [undefined, "#A9BC9F", "#DEC3AA"],
  office: ["#7F8CA6", "#A67F8C", "#9A9482"],
  dress: ["#A8636A", "#6A8CA0", "#8C9A6E"],
  skirt: [undefined, "#D8C3B0", "#B4BFC9"],
  cardi: [undefined, "#A0A6BC", "#BF9F82"],
  pants: [undefined, "#B7A9BF", "#C2B79E"],
  winter: [undefined, "#8E6F80", "#6F8796"],
};
/** Trousers and skirts, likewise. A suit and work clothes stay whole. */
const LOWS: Partial<Record<Fit, (string | undefined)[]>> = Object.fromEntries([
  ...["shirt", "hoodie", "knit", "track", "linen", "jacket", "vest", "argyle", "tweed"].map((f) => [f, [undefined, "#8C7C66", "#64748A", "#A89E8C"]]),
  ...["cardi", "wrap", "blouse", "pink", "winter", "pants"].map((f) => [f, [undefined, "#8E8272", "#6B7A92", "#B3A798"]]),
]);

interface Part {
  female: boolean;
  faces: Face[];
  fits: Fit[];
  elder?: boolean;
  /** Fixed colours for a part people recognise. */
  top?: string;
  low?: string;
}

const PARTS: Record<CastId, Part> = {
  // Minsu, from Re's Book 1 artwork: pale periwinkle shirt with rolled sleeves, near-black trousers. No one else has his face.
  minsu: { female: false, faces: ["ho"], fits: ["shirt"], top: "#BCC6F2", low: "#26272B" },
  gardener: { female: false, faces: ["baek"], fits: ["work"], elder: true },
  elder: { female: false, faces: ["halab", "choi", "oh"], fits: ["argyle", "tweed", "linen", "vest"], elder: true },
  vendor: { female: false, faces: ["oh", "gyu", "tae", "won", "choi"], fits: ["vest", "linen", "denim", "white"] },
  porter: { female: false, faces: ["gyu", "han", "tae", "won"], fits: ["denim", "jacket", "hoodie", "track"] },
  readerB: { female: false, faces: ["won", "jun", "seok", "tae"], fits: ["knit", "jacket", "shirt", "track"] },
  student2: { female: false, faces: ["min", "han", "jun", "gyu"], fits: ["hoodie", "track", "denim", "knit"] },
  friendA: { female: false, faces: ["min", "jun", "won", "han"], fits: ["jacket", "track", "hoodie", "shirt"] },
  painter: { female: false, faces: ["seok"], fits: ["denim"] },
  jihoon: { female: false, faces: ["min"], fits: ["hoodie"], top: "#5B6573" },
  kim: { female: false, faces: ["tae"], fits: ["suit"] },
  taeyang: { female: false, faces: ["jun"], fits: ["track"] },
  readerA: { female: true, faces: ["sora", "jisoo", "nari", "suk"], fits: ["wrap", "cardi", "blouse", "skirt"] },
  auntie: { female: true, faces: ["park", "suk", "mira", "eunji"], fits: ["cardi", "winter", "wrap", "office"] },
  shopper: { female: true, faces: ["eunji", "jisoo", "mira", "hana"], fits: ["blazer", "pants", "blouse", "dress"] },
  student1: { female: true, faces: ["yuna", "nari", "bora", "sora"], fits: ["skirt", "blazer", "pink", "wrap"] },
  walker: { female: true, faces: ["nari", "hana", "jisoo", "eunji"], fits: ["dress", "office", "pants", "blouse"] },
  barista: { female: true, faces: ["bora", "yuna", "sora"], fits: ["cook"], top: "#4A4542" },
  friendB: { female: true, faces: ["yuna", "jisoo", "hana", "bora"], fits: ["pink", "blazer", "skirt", "dress"] },
  park: { female: true, faces: ["park"], fits: ["wrap"], top: "#7A7F5A" },
  hana: { female: true, faces: ["hana"], fits: ["cardi"] },
  yuna: { female: true, faces: ["yuna"], fits: ["cook"], top: "#7A563C" },
  seoyeon: { female: true, faces: ["jisoo"], fits: ["skirt"], top: "#CBB89A" },
};

/** People whose job or age the part alone does not say. */
const THEIRS: Record<string, Partial<Part>> = {
  "n-grandma": { faces: ["halmo"], fits: ["winter"], elder: true },
  "a-grandpa": { faces: ["halab"], fits: ["tweed"], elder: true },
  "n-ticket": { faces: ["bora"], fits: ["office"], top: "#3E4A5E" },
  "s-attendant": { faces: ["gyu"], fits: ["suit"] },
  // Those who cook and bake wear white.
  "m-keeper-1": { faces: ["mira"], fits: ["cook"], top: PALETTE.white },
  "c-cook": { faces: ["suk"], fits: ["cook"], top: PALETTE.white },
  "s-owner": { faces: ["park"], fits: ["cook"], top: "#8A5A4E" },
  "a-cook": { faces: ["tae"], fits: ["white"] },
};

export function hash(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  // Stirred once more: ids that differ by a digit must not come out alike.
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
/** 0…1, the same for the same words. */
const chance = (id: string) => (hash(id) % 9973) / 9972;

/** Faces that belong to someone, or to an age: never lent to another part. */
const KEPT = new Set<Face>(["ho", "baek", "halab", "choi", "oh", "halmo", "park"]);
/** A part's own faces first; in a crowded place, any other of their sex and age before meeting one twice. */
function facesFor(part: Part): { face: Face; far: number }[] {
  const own = part.faces.map((face) => ({ face, far: 0 }));
  if (part.elder || part.faces.length < 2) return own;
  const rest = (part.female ? WOMEN : MEN).filter((f) => !KEPT.has(f) && !part.faces.includes(f));
  return [...own, ...rest.map((face) => ({ face: face as Face, far: 30 }))];
}

const partOf = (cast: CastId, id: string): Part => ({ ...PARTS[cast], ...THEIRS[id] });

/** A person from their parts: everything but the choice of face, outfit and colour comes from the id. */
function person(part: Part, id: string, face: Face, fit: Fit, top?: string): PersonLook {
  const s = (k: number) => Math.round((chance(`${id}|shape${k}`) * 3.2 - 1.6) * 100) / 100;
  const lows = LOWS[fit] ?? [undefined];
  const tall = (chance(`${id}|tall`) - 0.5) * 0.05;
  return {
    female: part.female,
    face,
    fit,
    tone: TONES[hash(`${id}|tone`) % TONES.length],
    top: part.top ?? top,
    low: part.low ?? lows[hash(`${id}|low`) % lows.length],
    // Older faces have a character of their own already.
    shape: part.elder ? [s(1) * 0.6, s(2) * 0.6, s(3) * 0.6, s(4) * 0.6] : [s(1), s(2), s(3), s(4)],
    smile: Math.round((0.12 + chance(`${id}|smile`) * 0.35) * 100) / 100,
    // Korean averages: about 1.73 m and 1.61 m; the oldest a little shorter.
    scale: (part.female ? 0.94 : 0.955) * (part.elder ? 0.97 : 1) + tall,
  };
}

interface Someone {
  id: string;
  room: string;
  cast: CastId;
}

const assigned = new WeakMap<readonly Someone[], Map<string, PersonLook>>();

/**
 * Everyone's look, chosen together: people whose part leaves no choice first,
 * then each of the rest takes the face, outfit and colour least seen so far:
 * new in their own place before anything else, then in the world.
 */
function castAll(everyone: readonly Someone[]): Map<string, PersonLook> {
  const out = new Map<string, PersonLook>();
  const seen = new Map<string, number>();
  const count = (k: string) => seen.get(k) ?? 0;
  const choices = (n: Someone) => partOf(n.cast, n.id).faces.length;
  const order = [...everyone].sort((a, b) => choices(a) - choices(b));
  for (const n of order) {
    const part = partOf(n.cast, n.id);
    let best: { face: Face; fit: Fit; top?: string } | null = null;
    let bestScore = Infinity;
    for (const { face, far } of facesFor(part))
      for (const fit of part.fits)
        for (const top of part.top ? [part.top] : (COLOURS[fit] ?? [undefined])) {
          const score =
            far +
            100 * count(`${n.room}|${face}`) +
            40 * count(`${n.room}|${fit}`) +
            400 * count(`${face}|${fit}|${top}`) +
            25 * count(`${face}|${fit}`) +
            4 * count(face) +
            2 * count(`${fit}|${top}`) +
            chance(`${n.id}|${face}|${fit}|${top}`);
          if (score < bestScore) {
            bestScore = score;
            best = { face, fit, top };
          }
        }
    if (!best) continue;
    for (const k of [`${n.room}|${best.face}`, `${n.room}|${best.fit}`, `${best.face}|${best.fit}|${best.top}`, `${best.face}|${best.fit}`, best.face, `${best.fit}|${best.top}`]) seen.set(k, count(k) + 1);
    out.set(n.id, person(part, n.id, best.face, best.fit, best.top));
  }
  return out;
}

/** This person's look, among everyone the world has. */
export function lookIn(n: Someone, everyone: readonly Someone[]): PersonLook {
  let all = assigned.get(everyone);
  if (!all) assigned.set(everyone, (all = castAll(everyone)));
  return all.get(n.id) ?? lookAlone(n.cast, n.id);
}

/** A look for someone outside the world's list (World 2's passers-by), from their id alone. */
export function lookAlone(cast: CastId, id: string): PersonLook {
  const part = partOf(cast, id);
  const pick = <T,>(list: readonly T[], k: string) => list[hash(`${id}|${k}`) % list.length];
  const fit = pick(part.fits, "fit");
  return person(part, id, pick(part.faces, "face"), fit, pick(COLOURS[fit] ?? [undefined], "colour"));
}
