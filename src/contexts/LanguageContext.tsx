import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/tracking";
import { arabicTwinOf, englishTwinOf, isArabicUrl, languageFromSearch } from "@/lib/arabicRoutes";
import { englishOfLocal, languageOfUrl, localTwinOf, withoutLang } from "@/lib/languageRoutes";

// "id" is Bahasa (Indonesian-leaning, Malaysia/Indonesia audience, added 2 Dec
// 2026). It has no dedicated URL twin yet (see translations.ts's "id" block
// comment) — it is a display-language choice like a browser setting, not a
// separate landing page, so none of the AR_HOME/twin logic below applies to it.
// "de" is German, a display language like "id" (23 Dec 2026). Its strings are
// a flat English -> German table, see src/i18n/deRuntime.ts.
// "zh" is Simplified Chinese, built the same way (25 Dec 2026).
// Ten pages have their own URL in these three languages, /id, /de and /zh
// (26 Dec 2026, src/lib/languageRoutes.ts); the rest still have none.
type Language = "en" | "ar" | "id" | "de" | "zh";

/**
 * The Arabic homepage (24 Sep 2026). The one URL whose language is fixed by
 * the URL itself: /ar is always Arabic, and switching language on the
 * homepage moves between "/" and "/ar" rather than re-dressing one document -
 * so each language has its own URL that search engines can index and pair
 * with hreflang. Every other page still follows the visitor's saved choice.
 */
const AR_HOME = "/ar";

/**
 * 27 Sep 2026 (GEO-03): six more pages have an Arabic URL ("/ar/pricing" etc.,
 * see src/lib/arabicRoutes.ts). Every Arabic URL is Arabic whatever was saved,
 * exactly like /ar.
 */
const onArabicHome = (): boolean =>
  typeof window !== "undefined" &&
  (window.location.pathname === AR_HOME || isArabicUrl(window.location.pathname));

/**
 * Move between the two homepage URLs without a reload. The LanguageProvider
 * sits outside BrowserRouter, so it cannot use navigate(); pushState plus a
 * popstate event is what BrowserRouter listens to, so the router follows.
 */
const goTo = (path: string) => {
  window.history.pushState({}, "", path + withoutLang(window.location.search) + window.location.hash);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

/** CLDR plural categories (subset used in this app) */
type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other";

/**
 * Returns the CLDR plural category for `count` in the given language.
 *
 * English: one → 1, other → everything else
 * Arabic:  zero → 0, one → 1, two → 2, few → 3-10, many → 11-99, other → 100+
 * (Arabic has 6 plural forms — the richest plural system of any major language.)
 */
function getPluralCategory(count: number, lang: Language): PluralCategory {
  if (lang === "ar") {
    if (count === 0) return "zero";
    if (count === 1) return "one";
    if (count === 2) return "two";
    if (count >= 3 && count <= 10) return "few";
    if (count >= 11 && count <= 99) return "many";
    return "other";
  }
  // Indonesian/Malay (CLDR: a single "other" category — no plural inflection).
  if (lang === "id") return "other";
  // Chinese has a single form too.
  if (lang === "zh") return "other";
  // English (and fallback for other languages)
  return count === 1 ? "one" : "other";
}

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  /** Set the language without moving URL (used by LanguageUrlSync). */
  setLanguage: (lang: Language) => void;
  /**
   * Switch to any of the three languages from a menu (the Header language
   * dropdown). Unlike toggleLanguage (which is wired to the binary AR url
   * twin for the old two-language pages), this only moves the URL when "ar"
   * is entered or left — picking "id" never navigates, since Bahasa has no
   * dedicated URL yet.
   */
  selectLanguage: (lang: Language) => void;
  t: (sectionOrPath: string, key?: string) => string;
  tArray: (sectionOrPath: string, key?: string) => any[];
  /**
   * Pluralization-aware translation.
   * The translation value must be an object with CLDR plural keys.
   * Supports {{count}} and any other {{variable}} interpolation.
   *
   * Example translation:
   *   { lessons: { one: "{{count}} lesson", other: "{{count}} lessons" } }
   * Usage:
   *   tPlural("lessons", 5) → "5 lessons"
   */
  tPlural: (
    sectionOrPath: string,
    count: number,
    vars?: Record<string, string | number>
  ) => string;
  /**
   * Interpolate `{{variable}}` placeholders in a translated string.
   * Usage: tInterpolate(t("greeting"), { name: "أحمد" })
   */
  tInterpolate: (template: string, vars: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

import { deDeep, hasTable, isFlatLanguage, loadFlatLanguage, setFlatLanguage } from "@/i18n/deRuntime";
import { translations as baseTranslations } from "@/i18n/translations";
import { dashboardPageExtra } from "@/i18n/dashboardPageExtra";

// The student-dashboard strings live in their own file; fold them into
// `dashboardPage` once, at load, so every t("dashboardPage.…") sees them.
const translations = {
  en: { ...baseTranslations.en, dashboardPage: { ...baseTranslations.en.dashboardPage, ...dashboardPageExtra.en } },
  ar: { ...baseTranslations.ar, dashboardPage: { ...baseTranslations.ar.dashboardPage, ...dashboardPageExtra.ar } },
};

/**
 * The last `userId:language` this browser successfully wrote to profiles.
 *
 * The effect below runs on mount as well as on change, so without this every
 * page load by a signed-in visitor issued a PATCH writing the value that was
 * already there - a write on a read-only visit to the homepage.
 *
 * Keyed by user id so a second account on the same browser is not mistaken
 * for the first. Only written after a successful UPDATE, so a failure retries
 * on the next load.
 */
/** True for a real visitor whose browser's first language is Arabic. */
const prefersArabicOnFirstVisit = (): boolean => {
  try {
    if (typeof navigator === "undefined") return false;
    if (/bot|crawl|spider|slurp|lighthouse|headlesschrome|prerender/i.test(navigator.userAgent || "")) return false;
    const first = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return first.toLowerCase().startsWith("ar");
  } catch {
    return false;
  }
};

/**
 * The same, for a browser whose first language is German, Simplified Chinese,
 * Indonesian or Malay (both read the Bahasa site).
 * Traditional Chinese browsers (Taiwan, Hong Kong, Macau) are left on English:
 * their readers can still pick Chinese from the menu.
 */
const flatLanguageOnFirstVisit = (): "de" | "zh" | "id" | null => {
  try {
    if (/bot|crawl|spider|slurp|lighthouse|headlesschrome|prerender/i.test(navigator.userAgent || "")) return null;
    const first = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
    if (/^de\b/.test(first)) return "de";
    if (/^(id|ms)\b/.test(first)) return "id";
    if (/^zh\b/.test(first) && !/hant|-(tw|hk|mo)\b/.test(first)) return "zh";
    return null;
  } catch {
    return null;
  }
};

const LANG_SYNCED_KEY = "k-lovers-lang-synced";

const alreadySynced = (stamp: string): boolean => {
  try {
    return localStorage.getItem(LANG_SYNCED_KEY) === stamp;
  } catch {
    // Privacy mode throws rather than returning null. Falling back to "not
    // synced" keeps the old always-write behaviour, which is the safe side:
    // a redundant write costs a request, a skipped one costs correctness.
    return false;
  }
};

const rememberSynced = (stamp: string): void => {
  try {
    localStorage.setItem(LANG_SYNCED_KEY, stamp);
  } catch {
    /* privacy mode — reverts to writing on every load */
  }
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguage] = useState<Language>(() => {
    // /ar is Arabic whatever was saved: the URL is the promise made to the
    // search result the visitor clicked.
    if (onArabicHome()) return "ar";
    const fixed = languageOfUrl(window.location.pathname);
    if (fixed) return fixed;
    // ?lang=en (e.g. from the /en redirect in vercel.json) is an explicit
    // choice and beats whatever this browser saved last time.
    const asked = languageFromSearch(window.location.search);
    if (asked) return asked;
    const saved = localStorage.getItem("k-lovers-lang");
    if (saved === "ar" || saved === "en" || saved === "id" || saved === "de" || saved === "zh") return saved;
    // First visit, nothing chosen yet (24 Nov 2026): a browser set to Arabic
    // reads Arabic. Arabic posts, Arabic emails and WhatsApp links all point at
    // the English URLs ("/free-trial", "/enroll-now"), so an Arabic reader on a
    // new phone landed on English copy. A page with an Arabic twin moves to it
    // (replaceState runs before the router mounts, so the router starts on the
    // /ar URL); any other page just renders in Arabic. Once the language is
    // saved below, this never runs again, and the switcher still wins.
    // Crawlers are left alone so "/" stays the English page they index.
    if (prefersArabicOnFirstVisit()) {
      const twin = arabicTwinOf(window.location.pathname);
      if (twin) {
        window.history.replaceState(window.history.state, "", twin + window.location.search + window.location.hash);
      }
      return "ar";
    }
    return flatLanguageOnFirstVisit() ?? "en";
  });

  // The German or Chinese table is loaded only for its visitors; re-render when it
  // arrives. Set during render so every child sees the right answer.
  setFlatLanguage(language);
  const [, setFlatReady] = useState<string | null>(null);
  useEffect(() => {
    if (!hasTable(language)) return;
    let cancelled = false;
    void loadFlatLanguage(language).then(() => !cancelled && setFlatReady(language));
    return () => {
      cancelled = true;
    };
  }, [language]);

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    // "zh-CN" makes the browser use Simplified Chinese letter shapes.
    document.documentElement.lang = language === "zh" ? "zh-CN" : language;
    localStorage.setItem("k-lovers-lang", language);
    // 23 Sep 2026: lets every GA4 report be split English / Arabic.
    window.gtag?.("set", "user_properties", { site_language: language });
  }, [language]);

  // Back/forward onto an Arabic URL shows Arabic; back onto the English twin
  // of a paired page shows English (this also ends the 24 Sep quirk where Back
  // from /ar to / stayed Arabic).
  useEffect(() => {
    const onPop = () => {
      const path = window.location.pathname;
      if (onArabicHome()) setLanguage("ar");
      else if (languageOfUrl(path)) setLanguage(languageOfUrl(path)!);
      // Only a language that has its own URL for this page is left behind. A
      // reader who just picked Chinese on /ar/pricing stays in Chinese.
      else setLanguage((now) => ((now === "ar" ? arabicTwinOf(path) : localTwinOf(path, now)) ? "en" : now));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // The language the website is displayed in IS the language this person reads
  // Klovers in, so it is the language Klovers writes to them in. Nothing else
  // decides it — not a name, not a country, not which language a class is
  // taught in.
  //
  // Until 14 Sep nothing recorded it at all: profiles.language sat on its 'ar'
  // default across all 107 rows while this provider was defaulting the display
  // to English. The two were never the same fact, so every language-aware
  // letter went out in Arabic. Signup now records the display language, and
  // this keeps it true afterwards — a signed-in person who switches the site
  // has changed the answer, and the next letter should follow them.
  //
  // Fire-and-forget, and nothing at all for a signed-out visitor: switching the
  // site language must stay instant, and a failed write is not worth a toast.
  //
  // 2026-09-18: and nothing at all when the value has not changed either. This
  // effect runs on mount too, so it was issuing a PATCH on every page load to
  // write what was already stored. See LANG_SYNCED_KEY above.
  //
  // 2026-09-24: "is anyone signed in?" is answered with getSession(), not
  // getUser(). For an anonymous visitor getUser() returns an
  // AuthSessionMissingError, which this effect logged with console.error on
  // every page of the site. No session is the normal anonymous state, not an
  // error. getSession() reads the stored session without a network call; the
  // UPDATE below is still checked server-side by RLS against the JWT.
  // getSession() only returns an error on a real failure (e.g. a refresh that
  // could not complete), never for a guest, so that one is still logged.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const { data, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) {
          console.warn("language: could not read the stored session:", sessionError.message);
          return;
        }
        const userId = data.session?.user?.id;
        if (!userId || cancelled) return;

        const stamp = `${userId}:${language}`;
        if (alreadySynced(stamp)) return;

        const { error: writeError } = await supabase
          .from("profiles")
          // Emails and the bot write only in Arabic or English, and treat any
          // other value as Arabic, so a German or Chinese reader is stored as English.
          .update({ language: isFlatLanguage(language) ? "en" : language })
          .eq("user_id", userId);
        if (writeError) {
          console.error("language: profile write failed:", writeError.message);
          return;
        }
        rememberSynced(stamp);
      } catch {
        // Non-critical — the display language still changed for them.
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [language]);

  // 23 Sep 2026: a switch is recorded in GA4 only (not an ad signal).
  // 24 Sep 2026: on the homepage the switch also moves between "/" and "/ar".
  const toggleLanguage = () => {
    const from = language;
    const to: Language = from === "en" ? "ar" : "en";
    const path = window.location.pathname;
    track.ga("language_switched", { from, to, page: path });
    setLanguage(to);
    // 27 Sep 2026: every paired page, not only the homepage ("/" and "/ar"
    // are the first entry of arabicTwinOf / englishTwinOf).
    const enPath = englishTwinOf(path) ?? englishOfLocal(path);
    const twin = to === "ar" ? arabicTwinOf(enPath ?? path) : enPath;
    if (twin) goTo(twin);
  };

  // 2 Dec 2026: three-way switch for the Header language menu. "ar" still
  // moves between URL twins exactly like toggleLanguage; "id" (Bahasa) never
  // does, since it has no twin pages yet — it's a plain display-language
  // choice, the same state Arabic was in before 24 Sep 2026.
  const selectLanguage = (to: Language) => {
    const from = language;
    if (from === to) return;
    const path = window.location.pathname;
    track.ga("language_switched", { from, to, page: path });
    setLanguage(to);
    // The English URL of this page, then the new language's own URL when it has one.
    const enPath = englishTwinOf(path) ?? englishOfLocal(path) ?? path;
    const target = (to === "ar" ? arabicTwinOf(enPath) : localTwinOf(enPath, to)) ?? enPath;
    if (target !== path) goTo(target);
  };

  const resolve = (sectionOrPath: string, key?: string): any => {
    let allKeys: string[];
    if (key !== undefined) {
      // Legacy: t("section", "nested.key")
      allKeys = [sectionOrPath, ...key.split(".")];
    } else {
      // New: t("section.nested.key")
      allKeys = sectionOrPath.split(".");
    }
    // German and Chinese have no nested block: they read the English one and map the text.
    let result: any = translations[isFlatLanguage(language) ? "en" : language] as any;
    for (const k of allKeys) {
      result = result?.[k];
    }
    // Bahasa is only partially translated (see translations.ts). Anything
    // missing there falls back to English instead of showing a raw key or
    // blank text, so an untranslated page stays readable.
    if (result === undefined && language === "id") {
      result = translations.en as any;
      for (const k of allKeys) {
        result = result?.[k];
      }
      return deDeep(result);
    }
    return isFlatLanguage(language) ? deDeep(result) : result;
  };

  const t = (sectionOrPath: string, key?: string): string => {
    const result = resolve(sectionOrPath, key);
    return typeof result === "string" ? result : (key ?? sectionOrPath);
  };

  const tArray = (sectionOrPath: string, key?: string): any[] => {
    const result = resolve(sectionOrPath, key);
    return Array.isArray(result) ? result : [];
  };

  const tInterpolate = (template: string, vars: Record<string, string | number>): string => {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) =>
      vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`
    );
  };

  const tPlural = (
    sectionOrPath: string,
    count: number,
    vars?: Record<string, string | number>
  ): string => {
    const pluralObj = resolve(sectionOrPath);
    if (typeof pluralObj !== "object" || pluralObj === null) {
      return sectionOrPath; // Fallback to key if shape is wrong
    }
    const category = getPluralCategory(count, language);
    // Walk through CLDR categories in priority order, falling back to "other"
    const categories: PluralCategory[] = [category, "other", "many", "few", "one"];
    let template = "";
    for (const cat of categories) {
      if (typeof pluralObj[cat] === "string") {
        template = pluralObj[cat];
        break;
      }
    }
    if (!template) return sectionOrPath;
    return tInterpolate(template, { count, ...vars });
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, setLanguage, selectLanguage, t, tArray, tPlural, tInterpolate }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
};
