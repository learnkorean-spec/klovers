import { useEffect } from "react";
import { adminLang, startAdminArabic, startAdminEnglish } from "@/lib/adminArabic";

/**
 * The admin screens are written in English, so they always read left to right —
 * whatever language the public site was last shown in (1 Oct 2026: the Today
 * screen came up right-to-left after the site had been viewed in Arabic, with
 * full stops jumping to the start of lines).
 *
 * LanguageProvider sets <html dir> from the site language. It sits above the
 * router and its effect runs after ours on first load, so a one-off write here
 * would be overwritten. Instead we hold <html> at ltr/en while an admin screen
 * is mounted (this also covers dialogs, menus and toasts, which render outside
 * the admin tree), and hand it back to the site language when leaving.
 *
 * 31 Dec 2026: Re can switch the admin to Arabic (button in the top bar). Then the
 * same hold keeps <html> at rtl/ar, and the dictionary is laid over the screen.
 */
export const useAdminLtr = () => {
  useEffect(() => {
    const html = document.documentElement;
    const lang = adminLang();
    const dir = lang === "ar" ? "rtl" : "ltr";
    let stop: (() => void) | null = null;
    let left = false;
    if (lang === "ar") {
      void import("@/i18n/adminAr.json").then((m) => {
        if (!left) stop = startAdminArabic(m.default as Record<string, string>);
      }).catch(() => { /* the English screen is still complete */ });
    } else {
      void import("@/i18n/adminEn.json").then((m) => {
        if (!left) stop = startAdminEnglish(m.default as Record<string, string>);
      }).catch(() => { /* a few screens stay in Arabic */ });
    }
    const hold = () => {
      if (html.dir !== dir) html.dir = dir;
      if (html.lang !== lang) html.lang = lang;
    };
    hold();
    const watcher = new MutationObserver(hold);
    watcher.observe(html, { attributes: true, attributeFilter: ["dir", "lang"] });

    return () => {
      left = true;
      stop?.();
      watcher.disconnect();
      let siteLang = "en";
      try {
        siteLang = localStorage.getItem("k-lovers-lang") === "ar" ? "ar" : "en";
      } catch {
        /* privacy mode — fall back to English */
      }
      html.dir = siteLang === "ar" ? "rtl" : "ltr";
      html.lang = siteLang;
    };
  }, []);
};
