/**
 * The admin in Arabic (Re, 31 Dec 2026).
 *
 * About 100 admin files are written in English. Rather than wrap 3,500 strings,
 * one dictionary (src/i18n/adminAr.json) is laid over the finished screen: every
 * text on it that has an entry is shown in Arabic, everything else stays as it
 * is. To add or fix a wording, edit the JSON. "#" in a key stands for a number.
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
/** Only text that is a date and nothing else: "Fri, 2 Jan 2027, 17:00". */
const DATE = new RegExp(`^(?=.*(?:${D}|\\d ${M}|${M} \\d))(?:${D}|${M}|\\d{1,4}|\\d{1,2}:\\d{2}|AM|PM|am|pm|at|[\\s,.·/-])+$`);

const dateToArabic = (s: string): string =>
  s
    .replace(new RegExp(`\\b${D}\\b`, "g"), (d) => DAYS[d.slice(0, 3)] ?? d)
    .replace(new RegExp(`\\b${M}\\b`, "g"), (m) => MONTHS[m.slice(0, 3)] ?? m)
    .replace(/\b(AM|am)\b/g, "ص")
    .replace(/\b(PM|pm)\b/g, "م")
    .replace(/ at /g, " ")
    .replace(/,/g, "،");

/** The Arabic for one text, or null when there is none. Outer spaces are kept. */
export function toArabic(text: string, dict: Record<string, string>): string | null {
  const core = text.replace(/\s+/g, " ").trim();
  if (!core || !/[A-Za-z]/.test(core)) return null;
  const pad = (s: string) => (/^\s/.test(text) ? " " : "") + s + (/\s$/.test(text) ? " " : "");
  if (Object.prototype.hasOwnProperty.call(dict, core)) return pad(dict[core]);
  if (DATE.test(core)) return pad(dateToArabic(core));
  const numbers = core.match(/\d+(?:[.,]\d+)*/g);
  if (numbers) {
    const key = core.replace(/\d+(?:[.,]\d+)*/g, "#");
    if (Object.prototype.hasOwnProperty.call(dict, key)) {
      let i = 0;
      return pad(dict[key].replace(/#/g, () => numbers[i++] ?? ""));
    }
  }
  return null;
}

const SKIP = "script,style,textarea,code,pre,[contenteditable],[lang='ar']:not(html):not([data-admin-root]),[lang='ko'],[data-no-ar]";
const ATTRS = ["placeholder", "title", "aria-label"];

/** Lays the dictionary over the page and keeps it there. Returns the off switch. */
export function startAdminArabic(dict: Record<string, string>): () => void {
  const painted = new WeakMap<Node, string>();
  const text = (n: Node) => {
    const now = n.nodeValue ?? "";
    if (painted.get(n) === now || n.parentElement?.closest(SKIP)) return;
    const ar = toArabic(now, dict);
    if (ar === null || ar === now) return;
    painted.set(n, ar);
    n.nodeValue = ar;
  };
  const attrs = (el: Element) => {
    for (const a of ATTRS) {
      const v = el.getAttribute(a);
      const ar = v ? toArabic(v, dict) : null;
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
