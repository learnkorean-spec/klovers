// Welcome copy for people who signed up to learn something other than Korean.
//
// 20 Dec 2026: /signup asks "which language do you want to learn?" and keeps
// the answer in auth user_metadata.learning_language (src/lib/learning.ts).
// Until now send-welcome-email ignored it, so a Buda (Hungarian) student got
// "find your real Korean level" and the Korean placement test. Korean, and
// accounts with no answer (everyone who signed up before 14 Dec), keep the
// original Korean email in index.ts.
//
// No brand name is used for the English site on purpose: whether it stays
// "Voca" is still Re's open decision (see the project doc of 20 Dec).

import {
  BRAND_DARK, BRAND_MUTED, BRAND_TEXT, SITE_URL, WHATSAPP_URL,
  brandButton, brandWrapper, unsubscribeFooter,
} from "../send-confirmation-email/templates/common.ts";

export type SisterSite = "hungarian" | "arabic" | "english";

export function sisterSiteOf(learning: unknown): SisterSite | null {
  return learning === "hungarian" || learning === "arabic" || learning === "english" ? learning : null;
}

const UTM = "utm_source=email&utm_medium=lifecycle&utm_campaign=welcome_auto";

const SITES: Record<SisterSite, {
  ar: { lang: string; site: string };
  en: { lang: string; site: string };
  page: (isAr: boolean) => string;
  trialAnchor: string;
  dashboard?: string;
}> = {
  hungarian: {
    ar: { lang: "المجرية", site: "Buda" },
    en: { lang: "Hungarian", site: "Buda" },
    page: (isAr) => `${isAr ? "/ar" : ""}/learn-hungarian`,
    trialAnchor: "#trial",
    dashboard: "/hu/listen",
  },
  arabic: {
    ar: { lang: "العربية", site: "مكتوب" },
    en: { lang: "Arabic", site: "maktub" },
    page: (isAr) => `${isAr ? "/ar" : ""}/learn-arabic`,
    trialAnchor: "#trial-booking",
  },
  english: {
    ar: { lang: "الإنجليزية", site: "" },
    en: { lang: "English", site: "" },
    page: (isAr) => `${isAr ? "/ar" : ""}/learn-english`,
    trialAnchor: "#trial",
  },
};

function waButton(isAr: boolean): string {
  return `<a href="${WHATSAPP_URL}" style="display: inline-block; background-color: #25D366 !important; color: #ffffff !important; padding: 10px 22px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px; margin: 4px;">💬 ${isAr ? "واتساب" : "WhatsApp"}</a>`;
}

export function buildSisterWelcome(site: SisterSite, name: string, isAr: boolean, unsubToken: string | undefined) {
  const s = SITES[site];
  const t = isAr ? s.ar : s.en;
  const safeName = (name || "").trim();
  const pageUrl = `${SITE_URL}${s.page(isAr)}?${UTM}`;
  const trialUrl = `${pageUrl}${s.trialAnchor}`;
  const dashUrl = s.dashboard ? `${SITE_URL}${s.dashboard}` : null;
  const siteBit = t.site ? (isAr ? ` في ${t.site}` : ` with ${t.site}`) : "";

  const content = isAr
    ? `
    <h1 style="color: ${BRAND_DARK}; font-size: 22px;">أهلاً بك${safeName ? ` يا ${safeName}` : ""}! 🎉</h1>
    <p>تم إنشاء حسابك لتعلّم ${t.lang}${siteBit}.</p>
    <p>أسهل بداية هي حصة تجريبية مجانية: تختار الموعد الذي يناسبك، ونعرف مستواك وهدفك، وتخرج منها بخطة واضحة.</p>
    <div style="margin: 20px 0; text-align: center;">${brandButton("احجز حصتك التجريبية المجانية", trialUrl)}</div>
    ${dashUrl ? `<div style="margin: 16px 0; text-align: center;">${brandButton("افتح لوحتك", dashUrl)}</div>` : ""}
    <p style="color: ${BRAND_TEXT}; font-size: 15px;">وكل التفاصيل والأسعار في صفحة ${t.lang}: <a href="${pageUrl}">${t.site || t.lang}</a></p>
    <p style="color: ${BRAND_MUTED}; font-size: 13px; margin-top: 24px;">وإذا احتجت إلى أي مساعدة، فنحن على واتساب:</p>
    <div style="margin: 12px 0; text-align: center;">${waButton(true)}</div>
  `
    : `
    <h1 style="color: ${BRAND_DARK}; font-size: 22px;">Welcome${safeName ? `, ${safeName}` : ""}! 🎉</h1>
    <p>Your account to learn ${t.lang}${siteBit} is ready.</p>
    <p>The easiest start is a free trial lesson: pick a time that suits you, we find your level and your goal, and you leave with a clear plan.</p>
    <div style="margin: 20px 0; text-align: center;">${brandButton("Book your free trial lesson", trialUrl)}</div>
    ${dashUrl ? `<div style="margin: 16px 0; text-align: center;">${brandButton("Open your dashboard", dashUrl)}</div>` : ""}
    <p style="color: ${BRAND_TEXT}; font-size: 15px;">Everything else, prices included, is on the ${t.lang} page: <a href="${pageUrl}">${t.site || t.lang}</a></p>
    <p style="color: ${BRAND_MUTED}; font-size: 13px; margin-top: 24px;">Need a hand at any point? We're on WhatsApp:</p>
    <div style="margin: 12px 0; text-align: center;">${waButton(false)}</div>
  `;

  const subject = isAr
    ? `أهلاً بك! حسابك لتعلّم ${t.lang} جاهز 🎉`
    : `Welcome! Your ${t.lang} account is ready 🎉`;

  return {
    subject,
    html: brandWrapper(content + unsubscribeFooter(unsubToken, isAr), isAr, isAr ? "دروس اللغات" : "Language Lessons"),
  };
}
