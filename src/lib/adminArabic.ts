/**
 * The admin in Arabic (Re, 31 Dec 2026).
 *
 * About 100 admin files are written in English. Rather than wrap 3,500 strings,
 * one dictionary (src/i18n/adminAr.json) is laid over the finished screen: every
 * text on it that has an entry is shown in Arabic, everything else stays as it
 * is. To add or fix a wording, edit the JSON. "#" in a key stands for a number,
 * "{}" for any text; its translation puts the parts back with {1}, {2}...
 *
 * The other way round (Re, 2 Jan 2027: "must be in english and arabic"): a few
 * screens are written in Arabic. In English mode src/i18n/adminEn.json is laid
 * over them by the same code.
 *
 * Nothing that is stored or sent goes through here: only what is painted.
 * Text inside fields, code and Arabic or Korean parts is never touched.
 */
export type AdminLang = "ar" | "en";
const KEY = "kl-admin-lang";

export const adminLang = (): AdminLang => {
  try {
    // Arabic unless she picked English in the top bar.
    return localStorage.getItem(KEY) === "en" ? "en" : "ar";
  } catch {
    return "en";
  }
};

/** For Radix parts (Tabs), which fall back to left-to-right on their own. */
export const adminDir = (): "rtl" | "ltr" => (adminLang() === "ar" ? "rtl" : "ltr");

export const setAdminLang = (lang: AdminLang): void => {
  try {
    localStorage.setItem(KEY, lang);
  } catch {
    /* privacy mode: stays as it is */
  }
  window.location.reload();
};

const DAYS: Record<string, string> = { Mon: "الاثنين", Tue: "الثلاثاء", Wed: "الأربعاء", Thu: "الخميس", Fri: "الجمعة", Sat: "السبت", Sun: "الأحد" };
const MONTHS: Record<string, string> = { Jan: "يناير", Feb: "فبراير", Mar: "مارس", Apr: "أبريل", May: "مايو", Jun: "يونيو", Jul: "يوليو", Aug: "أغسطس", Sep: "سبتمبر", Sept: "سبتمبر", Oct: "أكتوبر", Nov: "نوفمبر", Dec: "ديسمبر" };
const D = "(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?:day|sday|nesday|rsday|urday)?";
const M = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const ZONES: Record<string, string> = {
  "Africa/Cairo": "القاهرة", "Asia/Kuala_Lumpur": "ماليزيا", "Asia/Kuala Lumpur": "ماليزيا", "Asia/Singapore": "سنغافورة",
  Cairo: "القاهرة", Malaysia: "ماليزيا", Singapore: "سنغافورة",
};
const Z = Object.keys(ZONES).join("|");
/** Only text that is a date or a time and nothing else: "Fri, 2 Jan 2027, 17:00", "Mon 22:30 – 00:00", "4am–4:30am". */
const DATE = new RegExp(
  `^(?=.*(?:${D}|\\d ${M}|${M} \\d|\\d ?[AaPp][Mm]|\\d:\\d{2}.*(?:${Z})))(?:${Z}|${D}|${M}|\\d{1,2}(?::\\d{2})?(?: ?(?:AM|PM|am|pm)\\b)?|\\d{4}|at|[\\s,.·/()–—-])+$`,
);

const dateToArabic = (s: string): string =>
  s
    .replace(new RegExp(`\\b${D}\\b`, "g"), (d) => DAYS[d.slice(0, 3)] ?? d)
    .replace(new RegExp(`\\b${M}\\b`, "g"), (m) => MONTHS[m.slice(0, 3)] ?? m)
    .replace(new RegExp(Z, "g"), (z) => ZONES[z])
    .replace(/(\d) ?(?:AM|am)\b/g, "$1 ص")
    .replace(/(\d) ?(?:PM|pm)\b/g, "$1 م")
    .replace(/ at /g, " ")
    .replace(/,/g, "،");

type Dict = Record<string, string>;
const own = (d: Dict, k: string) => Object.prototype.hasOwnProperty.call(d, k);
const LATIN = /[A-Za-z]/;
const ARABIC = /[\u0600-\u06FF]/;
const NUMBER = /\d+(?:[.,]\d+)*/g;

interface Pattern { re: RegExp; to: string; letters: number; leads: boolean }
const patternCache = new WeakMap<Dict, Pattern[]>();
/** The keys with "{}", the most specific (most fixed letters) first. */
function patterns(dict: Dict): Pattern[] {
  const known = patternCache.get(dict);
  if (known) return known;
  const list = Object.keys(dict).filter((k) => k.includes("{}")).map((k) => {
    const fixed = k.split("{}");
    const body = fixed.map((f) => f.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    return {
      re: new RegExp(`^${body.reduce((a, b, i) => a + (i === 1 ? "(.+?)" : "(.*?)") + b)}$`),
      to: dict[k],
      letters: k.replace(/[^A-Za-z\u0600-\u06FF]/g, "").length,
      leads: (fixed[0].match(/[A-Za-z\u0600-\u06FF]/g) ?? []).length >= 4,
    };
  }).sort((a, b) => b.letters - a.letters);
  patternCache.set(dict, list);
  return list;
}

function translate(text: string, dict: Dict, from: RegExp, dates: boolean): string | null {
  const core = text.replace(/\s+/g, " ").trim();
  if (!core || !from.test(core)) return null;
  const pad = (s: string) => (/^\s/.test(text) ? " " : "") + s + (/\s$/.test(text) ? " " : "");
  const plain = (s: string): string | null => {
    if (own(dict, s)) return dict[s];
    if (dates && DATE.test(s)) return dateToArabic(s);
    const numbers = s.match(NUMBER);
    const key = numbers && s.replace(NUMBER, "#");
    if (!numbers || !key || !own(dict, key)) return null;
    let i = 0;
    return dict[key].replace(/#/g, () => numbers[i++] ?? "");
  };
  const exact = plain(core);
  if (exact !== null) return pad(exact);
  for (const p of patterns(dict)) {
    const m = p.re.exec(core);
    if (!m) continue;
    const parts = m.slice(1).map((v) => ({ v, t: plain(v.trim()) }));
    // "{} of {}" is also half of all English: a short wording counts only
    // around numbers and words the dictionary knows, never inside a title.
    if (p.letters < 8 && !p.leads && !parts.every((x) => x.t !== null || !x.v || /\d/.test(x.v))) continue;
    return pad(p.to.replace(/\{(\d)\}/g, (_, n) => { const x = parts[Number(n) - 1]; return x ? x.t ?? x.v : ""; }));
  }
  return null;
}

/** The Arabic for one text, or null when there is none. Outer spaces are kept. */
export const toArabic = (text: string, dict: Dict): string | null => translate(text, dict, LATIN, true);
/** The English for a text written in Arabic in the code, or null. */
export const toEnglish = (text: string, dict: Dict): string | null => translate(text, dict, ARABIC, false);

const SKIP_ALWAYS = "script,style,textarea,code,pre,[contenteditable],[lang='ko'],[data-no-ar]";
const SKIP_AR = `${SKIP_ALWAYS},[lang='ar']:not(html):not([data-admin-root])`;
const ATTRS = ["placeholder", "title", "aria-label"];

/** Lays the dictionary over the page and keeps it there. Returns the off switch. */
export const startAdminArabic = (dict: Dict): (() => void) => startOverlay((t) => toArabic(t, dict), SKIP_AR);
export const startAdminEnglish = (dict: Dict): (() => void) => startOverlay((t) => toEnglish(t, dict), SKIP_ALWAYS);

function startOverlay(find: (text: string) => string | null, skip: string): () => void {
  // Most texts on a screen have no entry (names, emails, titles): look once.
  const seen = new Map<string, string | null>();
  const wording = (t: string) => {
    let w = seen.get(t);
    if (w === undefined) {
      if (seen.size > 20000) seen.clear();
      w = find(t);
      seen.set(t, w);
    }
    return w;
  };
  const painted = new WeakMap<Node, string>();
  const text = (n: Node) => {
    const now = n.nodeValue ?? "";
    if (painted.get(n) === now || n.parentElement?.closest(skip)) return;
    const ar = wording(now);
    if (ar === null || ar === now) return;
    painted.set(n, ar);
    n.nodeValue = ar;
  };
  const attrs = (el: Element) => {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      const ar = v ? wording(v) : null;
      if (ar !== null && ar !== v) el.setAttribute(a, ar);
    }
  };
  const visit = (root: Node) => {
    if (root.nodeType === 3) return text(root);
    if (root.nodeType !== 1) return;
    attrs(root as Element);
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      if (walk.currentNode.nodeType === 3) text(walk.currentNode);
      else attrs(walk.currentNode as Element);
    }
  };
  visit(document.body);
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "characterData") text(r.target);
      else if (r.type === "attributes") attrs(r.target as Element);
      else r.addedNodes.forEach(visit);
    }
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  return () => observer.disconnect();
}
