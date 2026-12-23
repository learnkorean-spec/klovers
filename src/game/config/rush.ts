import { SHOP_ITEMS } from "./interactions";

/**
 * Market rush: a minute behind the stall. Customers say what they want
 * (the recordings the shops already have), the learner puts it on the tray.
 *
 * The six canon questions: 1 hearing a word, a number and a counter as one
 * request; 2 once the market is open (the learner's real level); 3 the
 * market's stallholders, who ask for a hand; 4 the Vocabulary Market;
 * 5 the market opens by course level only; 6 the best tray of the day is kept
 * by the stall. Exploration only: it never counts as learning progress.
 *
 * What was missed comes back two customers later, then once more: the words
 * that need it are the ones met again.
 */
export const RUSH_SECONDS = 60;
export const RUSH_ITEMS: readonly string[] = [...SHOP_ITEMS.fruit, ...SHOP_ITEMS.food];
/** From this customer on, their words are only heard; the text comes on request. */
export const RUSH_BY_EAR = 4;

export interface Order {
  item: string;
  count: number;
}
export const same = (a: Order, b: Order) => a.item === b.item && a.count === b.count;

export interface RushQueue {
  /** Missed orders, and after how many more customers each returns. */
  back: { order: Order; inTurns: number }[];
  last: Order | null;
}

/** Who comes next: a missed order whose turn has come, else someone new (never the same twice running). */
export function nextOrder(q: RushQueue, random: () => number = Math.random): { order: Order; queue: RushQueue } {
  const back = q.back.map((b) => ({ ...b, inTurns: b.inTurns - 1 }));
  const due = back.findIndex((b) => b.inTurns <= 0 && !(q.last && same(q.last, b.order)));
  if (due >= 0) {
    const order = back[due].order;
    return { order, queue: { back: back.filter((_, i) => i !== due), last: order } };
  }
  let order: Order;
  do order = { item: RUSH_ITEMS[Math.floor(random() * RUSH_ITEMS.length) % RUSH_ITEMS.length], count: 1 + (Math.floor(random() * 3) % 3) };
  while (q.last && q.last.item === order.item);
  return { order, queue: { back, last: order } };
}

/** A missed order: seen again two customers on, and once more after five. */
export const missed = (q: RushQueue, order: Order): RushQueue => ({ ...q, back: [...q.back.filter((b) => !same(b.order, order)), { order, inTurns: 2 }, { order, inTurns: 5 }] });

/** Ten for a right tray, and two more for each one before it without a miss, up to ten. */
export const points = (streak: number): number => 10 + Math.min(10, streak * 2);

export const RUSH_UI = {
  en: {
    title: "Market rush",
    line: "The stall is busy and needs a hand. Listen, fill the tray, hand it over. One minute.",
    note: "The first customers are written down for you. After that, by ear.",
    start: "Start",
    give: "Hand it over",
    clear: "Empty the tray",
    show: "Show the words",
    hear: "Hear it again",
    score: "Points",
    best: "Best",
    seconds: "s",
    missed: "They asked for this. They will be back.",
    over: "The stall is quiet again",
    served: (n: number) => `${n} customers served`,
    newBest: "The best tray yet",
    again: "Once more",
    close: "Close",
    revisit: "Worth hearing again",
    clean: "Not one order missed.",
    tray: "The tray",
  },
  ar: {
    title: "زحمة السوق",
    line: "البسطة مزدحمة وتحتاج إلى مساعدة. الاستماع، ثم ملء الصينية، ثم تسليمها. دقيقة واحدة.",
    note: "طلبات الزبائن الأوائل مكتوبة. بعد ذلك بالسمع فقط.",
    start: "بدء",
    give: "تسليم الطلب",
    clear: "إفراغ الصينية",
    show: "إظهار الكلمات",
    hear: "سماع مرة أخرى",
    score: "النقاط",
    best: "الأفضل",
    seconds: "ث",
    missed: "هذا هو الطلب. سيعود الزبون بعد قليل.",
    over: "عاد الهدوء إلى البسطة",
    served: (n: number) => `عدد الزبائن ${n}`,
    newBest: "أفضل نتيجة حتى الآن",
    again: "مرة أخرى",
    close: "إغلاق",
    revisit: "تستحق السماع مرة أخرى",
    clean: "كل الطلبات صحيحة.",
    tray: "الصينية",
  },
} as const;
