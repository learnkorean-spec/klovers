/**
 * Pure rules for the teacher-onboarding function (no Deno, no network), so
 * vitest can cover them.
 */
export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const LEVEL_RE = /^[a-z0-9_]+(:[a-z0-9_]+){0,2}$/;
/** A subject outside the current courses, "other:French" (src/lib/teacherSubjects.ts). */
const OTHER_RE = /^other:[^<>:\p{Cc}]{2,60}$/u;
const DAYS = ["sat", "sun", "mon", "tue", "wed", "thu", "fri"];
const PARTS = ["morning", "afternoon", "evening"];
const EXPERIENCE = ["starting", "one_to_three", "over_three"];
export const BIO_MIN = 40;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown, ok: (s: string) => boolean, max: number): string[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && ok(x)))].slice(0, max) : [];

export function cleanAvailability(v: unknown): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  if (!v || typeof v !== "object") return out;
  for (const d of DAYS) {
    const parts = list((v as Record<string, unknown>)[d], (p) => PARTS.includes(p), 3);
    if (parts.length) out[d] = PARTS.filter((p) => parts.includes(p));
  }
  return out;
}

/** An address the page may show as a link: http(s) only, or nothing. */
export function cleanLink(v: unknown): string | null {
  const s = str(v, 300);
  if (!s) return null;
  try {
    const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export function cleanTimezone(v: unknown): string | null {
  const s = str(v, 60);
  try {
    new Intl.DateTimeFormat("en", { timeZone: s });
    return s || null;
  } catch {
    return null;
  }
}

export function parseApplication(b: Record<string, unknown>) {
  const row = {
    full_name: str(b.full_name, 120),
    email: str(b.email, 254).toLowerCase(),
    phone: str(b.phone, 30) || null,
    languages: list(b.languages, (s) => /^[a-z]{2,20}$/.test(s) || OTHER_RE.test(s), 15),
    course_levels: list(b.course_levels, (s) => (s.length <= 40 && LEVEL_RE.test(s)) || OTHER_RE.test(s), 45),
    years_experience: EXPERIENCE.includes(b.years_experience as string) ? (b.years_experience as string) : "",
    class_types: list(b.class_types, (s) => ["group", "private"].includes(s), 2),
    teaches_in: list(b.teaches_in, (s) => /^[a-z]{2,20}$/.test(s), 6),
    certificate: str(b.certificate, 200) || null,
    intro_link: cleanLink(b.intro_link),
    timezone: cleanTimezone(b.timezone),
    availability: cleanAvailability(b.availability),
    message: str(b.message, 1000) || null,
    ui_language: ["ar", "en", "id", "de", "zh"].includes(b.ui_language as string) ? (b.ui_language as string) : "en",
  };
  const missing: string[] = [];
  if (row.full_name.length < 2) missing.push("full_name");
  if (!EMAIL_RE.test(row.email)) missing.push("email");
  if (!row.languages.length) missing.push("languages");
  if (!row.course_levels.length) missing.push("course_levels");
  if (!row.years_experience) missing.push("years_experience");
  return missing.length ? { ok: false as const, missing } : { ok: true as const, row };
}

export const profileReady = (t: { photo_url: string | null; bio: string | null }) =>
  !!t.photo_url && (t.bio ?? "").trim().length >= BIO_MIN;
export const availabilityReady = (t: { availability: unknown; timezone: string | null }) =>
  !!t.timezone && Object.keys(cleanAvailability(t.availability)).length > 0;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

type Kind = "received" | "accepted";
// Replies to these letters go to the academy mailbox, which stopped receiving
// mail in December 2026, so every letter also gives WhatsApp (same number as
// src/lib/siteConfig.ts; a test keeps them equal).
export const TEACHER_WHATSAPP = "https://wa.me/201010003084";
const ASK: Record<string, string> = {
  en: "Questions? Message us on WhatsApp",
  ar: "للاستفسار، يمكن مراسلتنا عبر واتساب",
  id: "Ada pertanyaan? Kirim pesan lewat WhatsApp",
  de: "Fragen? Schreib uns auf WhatsApp",
  zh: "有问题？请在 WhatsApp 上联系我们",
};
const COPY: Record<string, Record<Kind, { subject: string; hi: string; lines: string[]; cta: string }>> = {
  en: {
    received: {
      subject: "We received your application to teach with Klovers",
      hi: "Hi",
      lines: [
        "Thank you for applying to teach with Klovers. Your application is saved and we read every one ourselves. You will have our answer by email within one week.",
        "This private link shows where your application stands. Please keep it to yourself.",
      ],
      cta: "See my application",
    },
    accepted: {
      subject: "Welcome to the Klovers teaching team",
      hi: "Welcome",
      lines: [
        "Your application was accepted, and we are glad to have you with us.",
        "Your private page now lists the steps before your first class. The first ones are quick: a photo, a few lines about you, and your free times.",
      ],
      cta: "Start my steps",
    },
  },
  ar: {
    received: {
      subject: "وصلنا طلب التدريس مع كلوفرز",
      hi: "مرحبًا",
      lines: [
        "شكرًا على التقديم للتدريس مع كلوفرز. الطلب محفوظ، ونقرأ كل طلب بأنفسنا. سيصل ردنا عبر البريد الإلكتروني خلال أسبوع.",
        "يوضح هذا الرابط الخاص مرحلة الطلب. يُرجى عدم مشاركته مع أحد.",
      ],
      cta: "متابعة الطلب",
    },
    accepted: {
      subject: "أهلًا بك في فريق التدريس في كلوفرز",
      hi: "أهلًا بك",
      lines: [
        "تم قبول الطلب، ويسعدنا الانضمام إلى فريقنا.",
        "تعرض الصفحة الخاصة الآن الخطوات التي تسبق الحصة الأولى. البداية سريعة: صورة، ونبذة قصيرة، والأوقات المتاحة.",
      ],
      cta: "بدء الخطوات",
    },
  },
  id: {
    received: {
      subject: "Lamaran mengajar Anda di Klovers sudah kami terima",
      hi: "Halo",
      lines: [
        "Terima kasih sudah melamar untuk mengajar di Klovers. Lamaran Anda tersimpan dan kami membaca semuanya sendiri. Jawaban kami akan Anda terima lewat email dalam satu minggu.",
        "Tautan pribadi ini menunjukkan tahap lamaran Anda. Mohon jangan dibagikan.",
      ],
      cta: "Lihat lamaran saya",
    },
    accepted: {
      subject: "Selamat datang di tim pengajar Klovers",
      hi: "Selamat datang",
      lines: [
        "Lamaran Anda diterima, dan kami senang Anda bergabung.",
        "Halaman pribadi Anda kini menampilkan langkah sebelum kelas pertama. Awalnya cepat: foto, beberapa kalimat tentang Anda, dan waktu luang Anda.",
      ],
      cta: "Mulai langkah saya",
    },
  },
  de: {
    received: {
      subject: "Wir haben deine Bewerbung als Lehrkraft bei Klovers erhalten",
      hi: "Hallo",
      lines: [
        "Danke für deine Bewerbung als Lehrkraft bei Klovers. Sie ist gespeichert, und wir lesen jede selbst. Unsere Antwort bekommst du innerhalb einer Woche per E-Mail.",
        "Dieser private Link zeigt dir den Stand deiner Bewerbung. Bitte gib ihn nicht weiter.",
      ],
      cta: "Meine Bewerbung ansehen",
    },
    accepted: {
      subject: "Willkommen im Klovers Team",
      hi: "Willkommen",
      lines: [
        "Deine Bewerbung wurde angenommen, und wir freuen uns, dass du dabei bist.",
        "Deine private Seite zeigt jetzt die Schritte vor deiner ersten Stunde. Die ersten gehen schnell: ein Foto, ein paar Zeilen über dich und deine freien Zeiten.",
      ],
      cta: "Meine Schritte beginnen",
    },
  },
  zh: {
    received: {
      subject: "我们已收到你在 Klovers 任教的申请",
      hi: "你好",
      lines: [
        "感谢你申请在 Klovers 任教。申请已保存，每一份我们都会亲自阅读，并在一周内通过邮件回复你。",
        "这个专属链接显示你的申请进展。请不要转发给别人。",
      ],
      cta: "查看我的申请",
    },
    accepted: {
      subject: "欢迎加入 Klovers 教师团队",
      hi: "欢迎",
      lines: [
        "你的申请已通过，很高兴你加入我们。",
        "你的专属页面现在列出了第一节课之前的步骤。前几步很快：一张照片、几句自我介绍和你的空闲时间。",
      ],
      cta: "开始我的步骤",
    },
  },
};

export function buildTeacherEmail(kind: Kind, lang: string, name: string, link: string) {
  const c = (COPY[lang] ?? COPY.en)[kind];
  const rtl = lang === "ar";
  const first = name.trim().split(/\s+/)[0];
  const hello = `${c.hi} ${first}${rtl ? "،" : ","}`;
  const p = (s: string) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#2E2E2E;">${s}</p>`;
  const html = `<!DOCTYPE html><html lang="${rtl ? "ar" : lang}" dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body bgcolor="#FFF9EC" style="margin:0;padding:24px 12px;background:#FFF9EC;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:16px;">
<tr><td style="padding:22px 28px;background:#FFFF00;border-radius:16px 16px 0 0;font-size:18px;font-weight:bold;color:#2E2E2E;text-align:${rtl ? "right" : "left"};">Klovers</td></tr>
<tr><td style="padding:28px;text-align:${rtl ? "right" : "left"};">${p(esc(hello))}${c.lines.map((l) => p(esc(l))).join("")}
<a href="${esc(link)}" style="display:inline-block;margin:8px 0 4px;padding:14px 28px;background:#FFFF00;color:#2E2E2E;text-decoration:none;font-weight:bold;font-size:16px;border-radius:999px;">${esc(c.cta)}</a>
<p style="margin:20px 0 0;font-size:14px;line-height:1.7;"><a href="${TEACHER_WHATSAPP}" style="color:#2E2E2E;">${esc(ASK[lang] ?? ASK.en)}</a></p>
</td></tr></table></td></tr></table></body></html>`;
  return { subject: c.subject, html, text: [hello, "", ...c.lines, "", `${c.cta}: ${link}`, "", `${ASK[lang] ?? ASK.en}: ${TEACHER_WHATSAPP}`, "", "Klovers"].join("\n") };
}
