/**
 * The word album: every Korean word the world holds, and which of them this
 * browser has met. Exploration only, like the words themselves
 * (systems/worldState.ts): it is never counted as learning progress.
 */
import { WORLD_COPY, type WorldLang } from "./copy";
import { INTERACTABLES, shopOf } from "./interactions";
import type { RoomId } from "./rooms";

export interface AlbumWord {
  ko: string;
  room: RoomId;
  roman: string;
  meaning: string;
  example?: { ko: string; gloss: string };
}

/** Things sold only over a counter (no card of their own on the street). */
const SHOP_ONLY = ["빵", "우유", "녹차", "케이크"];

export function albumWords(lang: WorldLang): AlbumWord[] {
  const copy = WORLD_COPY[lang];
  const out = new Map<string, AlbumWord>();
  for (const it of INTERACTABLES) {
    if (!it.word || !it.learn || out.has(it.word)) continue;
    const c = copy.learn[it.learn] as { roman: string; meaning: string; example?: { ko: string; gloss: string } };
    out.set(it.word, { ko: it.word, room: it.room, roman: c.roman, meaning: c.meaning, example: c.example });
  }
  for (const ko of SHOP_ONLY) {
    const item = copy.shop.items[ko];
    const room = INTERACTABLES.find((i) => i.kind === "shop" && i.shop === shopOf(ko))?.room;
    if (item && room && !out.has(ko)) out.set(ko, { ko, room, roman: item.roman, meaning: item.meaning });
  }
  return [...out.values()];
}

/** How many of the album's words have been met. */
export const albumCount = (met: readonly string[], words: readonly AlbumWord[]): number => words.filter((w) => met.includes(w.ko)).length;

/** The listening round needs a choice of three, so it opens at three words. */
export const LISTEN_MIN = 3;

/**
 * One listening question: a word to hear and three of the met words to pick
 * from. A word missed before is asked first, until it is picked right.
 */
export function listenRound(met: readonly AlbumWord[], last: string | null, misheard: readonly string[] = [], random: () => number = Math.random): { answer: AlbumWord; choices: AlbumWord[] } | null {
  if (met.length < LISTEN_MIN) return null;
  const take = (from: AlbumWord[]) => from.splice(Math.floor(random() * from.length), 1)[0];
  const fresh = met.filter((w) => w.ko !== last);
  const again = fresh.filter((w) => misheard.includes(w.ko));
  const answer = take(again.length ? again : [...fresh]);
  const rest = met.filter((w) => w.ko !== answer.ko);
  const choices = [take(rest), take(rest)];
  choices.splice(Math.floor(random() * 3), 0, answer);
  return { answer, choices };
}

export const ALBUM_UI = {
  en: {
    button: "Words",
    title: "My word album",
    line: "Every Korean word you meet in the world is kept here. Tap a word to hear it.",
    close: "Close",
    unknown: "Not met yet",
    listen: "Listening round",
    listenLocked: "Meet three words to open the listening round.",
    question: "Which word did you hear?",
    again: "Hear it again",
    right: "Right!",
    wrong: "That was",
    next: "Next",
    back: "Back to the album",
    score: "Right answers",
    again2: "Listen again",
  },
  ar: {
    button: "كلماتي",
    title: "ألبوم كلماتي",
    line: "كل كلمة كورية تقابلها في العالم تُحفظ هنا. اضغط على الكلمة لتسمعها.",
    close: "إغلاق",
    unknown: "لم تقابلها بعد",
    listen: "جولة الاستماع",
    listenLocked: "قابل ثلاث كلمات لتفتح جولة الاستماع.",
    question: "أي كلمة سمعت؟",
    again: "اسمعها مرة أخرى",
    right: "صحيح!",
    wrong: "كانت",
    next: "التالي",
    back: "العودة إلى الألبوم",
    score: "إجابات صحيحة",
    again2: "اسمعها ثانية",
  },
} as const;
