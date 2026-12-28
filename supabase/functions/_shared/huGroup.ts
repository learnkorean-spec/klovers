// Hungarian group classes: the texts the bot sends and the small helpers both
// the webhook (/start <code>) and the 15-minute job (hu-group-followups) use.
// Re, 19 Dec 2026: student picks a class, the bot catches them on Telegram at
// that moment, asks for payment when 3 are in, links go out when she goes live.

import { BANK_AR, BANK_EN, CLASS_CARD_PAYMENT, VODAFONE_AR } from "./bankPay.ts";

// Same number as INSTAPAY_NUMBER in src/lib/siteConfig.ts.
export const HU_INSTAPAY_NUMBER = "01126762062";

const DAY_AR = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];

export type HuSlot = {
  id: string; name: string; day_of_week: number; start_time: string; timezone: string;
  duration_min: number; capacity: number; min_to_run: number; status: string;
  kind?: string; expires_at?: string | null; course_language?: string | null;
  meeting_url: string | null; telegram_invite_url: string | null; start_date: string | null;
};
export type HuSeat = {
  id: string; slot_id: string; name: string; contact: string; country: string | null;
  chat_id: number | null; status: string; price_label: string | null;
  pay_due_at: string | null; link_code: string; timezone?: string | null;
};

// Group classes run on this same system for Hungarian, English and Arabic
// (Re, 21 Dec 2026). Arabic-course students are foreigners, so their bot
// messages are in English; the other two stay in Egyptian Arabic.
export type HuCourse = "hungarian" | "english" | "arabic";
export function courseOf(slot?: Pick<HuSlot, "course_language"> | null): HuCourse {
  const c = slot?.course_language;
  return c === "english" || c === "arabic" ? c : "hungarian";
}
const GROUP_AR: Record<HuCourse, string> = { hungarian: "مجموعة المجرية", english: "مجموعة الإنجليزي", arabic: "مجموعة العربي" };
const PAGE: Record<HuCourse, string> = { hungarian: "learn-hungarian", english: "learn-english", arabic: "learn-arabic" };
const isEn = (slot?: HuSlot | null) => courseOf(slot) === "arabic";

/** Offset (ms) of a time zone from UTC at an instant. */
function tzOffsetMs(at: number, tz: string): number {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(at)).map((x) => [x.type, x.value]));
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - at;
}

/** The student's own weekday and time for this weekly class, when their zone differs (Re, 20 Dec 2026). */
export function studentLocalWhen(slot: HuSlot, tz?: string | null, from = new Date()): string | null {
  if (!tz || tz === slot.timezone) return null;
  try {
    const [h, m] = slot.start_time.split(":").map(Number);
    for (let d = 0; d < 8; d++) {
      const probe = new Date(from.getTime() + d * 86_400_000);
      const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: slot.timezone, year: "numeric", month: "2-digit", day: "2-digit" })
        .formatToParts(probe).map((x) => [x.type, x.value]));
      if (new Date(Date.UTC(+p.year, +p.month - 1, +p.day)).getUTCDay() !== slot.day_of_week) continue;
      const guess = Date.UTC(+p.year, +p.month - 1, +p.day, h, m);
      let at = guess - tzOffsetMs(guess, slot.timezone);
      at = guess - tzOffsetMs(at, slot.timezone);
      const txt = new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: tz, weekday: "long", hour: "numeric", minute: "2-digit" }).format(new Date(at));
      return `يعني عندك: كل ${txt} (${tz.replace(/_/g, " ")})`;
    }
  } catch { /* unknown zone: Cairo time only */ }
  return null;
}

export function slotWhen(slot: HuSlot, tz?: string | null): string {
  const [hh, mm] = slot.start_time.split(":").map(Number);
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const part = hh < 12 ? "الصبح" : hh < 17 ? "العصر" : "بالليل";
  const clock = `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${part}`;
  const zone = slot.timezone === "Africa/Cairo" ? "بتوقيت القاهرة" : `(${slot.timezone})`;
  const mine = studentLocalWhen(slot, tz);
  return `كل ${DAY_AR[slot.day_of_week]} ${clock} ${zone}، ${slot.duration_min} دقيقة` + (mine ? `\n${mine}` : "");
}

export function huPayUrl(seat: HuSeat): string {
  return `https://ewtdgpbybkceokfohhyg.supabase.co/functions/v1/hu-group-checkout?c=${encodeURIComponent(seat.link_code)}`;
}

export function isEgypt(seat: HuSeat): boolean {
  const c = (seat.country ?? "").toLowerCase();
  return /egypt|مصر|cairo/.test(c) || /egp/i.test(seat.price_label ?? "");
}

// Group USD price per tier, same numbers as HUNGARIAN_USD in
// src/lib/coursePackages.ts and the same countries as tierCountries
// in src/lib/stripePrices.ts (plus the English names Intl.DisplayNames gives
// for UAE, Korea and Turkey, which the suggest-a-time form stores).
// English and Arabic: the one-month group prices of packagePrice() in the same file.
const GROUP_USD: Record<HuCourse, { local: number; regional: number; global: number }> = {
  hungarian: { local: 32, regional: 40, global: 50 },
  english: { local: 20, regional: 30, global: 50 },
  arabic: { local: 25, regional: 30, global: 60 },
};
const HU_TIER_COUNTRIES: Record<"local" | "regional" | "global", string[]> = {
  local: ["Egypt", "Morocco", "Tunisia", "Algeria", "Libya", "Jordan", "Lebanon", "Iraq", "Syria", "Sudan", "Yemen", "Indonesia", "Vietnam", "Philippines", "India", "Pakistan"],
  regional: ["Malaysia", "China", "Thailand", "Brazil", "Mexico", "Colombia", "Argentina", "Turkey", "Türkiye"],
  global: ["UAE", "United Arab Emirates", "Saudi Arabia", "Qatar", "Bahrain", "Oman", "Kuwait", "United States", "United Kingdom", "Germany", "France", "Canada", "Australia", "Japan", "South Korea", "Korea"],
};

/** USD group price for a seat outside Egypt, from its country first (the
 * label is sent by the browser), then from its "$NN" label. null when neither
 * is known: the bot then says Re will send the method, as before. */
export function huUsdPrice(seat: Pick<HuSeat, "country" | "price_label">, course: HuCourse = "hungarian"): number | null {
  // A package of more than one month chosen on the enrol page (21 Dec 2026):
  // its label carries the full price, e.g. "$108 · 3 months (12 classes)".
  const pkg = /\$\s*(\d+)\s*·\s*(\d+)\s*months/.exec(seat.price_label ?? "");
  if (pkg && Number(pkg[2]) > 1) return Number(pkg[1]);
  const table = GROUP_USD[course];
  const c = (seat.country ?? "").trim().toLowerCase();
  for (const [tier, list] of Object.entries(HU_TIER_COUNTRIES)) {
    if (list.some((x) => x.toLowerCase() === c)) return table[tier as keyof typeof table];
  }
  const m = /\$\s*(\d+)/.exec(seat.price_label ?? "");
  const usd = m ? Number(m[1]) : NaN;
  return (Object.values(table) as number[]).includes(usd) ? usd : null;
}

/** Plain English weekly time for Arabic-course students. */
function slotWhenEn(slot: HuSlot): string {
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  return `Every ${days[slot.day_of_week]} at ${slot.start_time.slice(0, 5)} Cairo time, ${slot.duration_min} minutes`;
}

export function confirmText(seat: HuSeat, slot: HuSlot, taken: number): string {
  const ready = slot.status === "live" || taken >= slot.min_to_run;
  if (isEn(slot)) {
    return `Hi ${seat.name} 👋\nYour seat in the Arabic group is saved ✅\n${slotWhenEn(slot)}\n\n` +
      (ready
        ? `The group is full 🎉 I will send you how to pay here within 15 minutes.`
        : `The group starts when we are ${slot.min_to_run} students. We are ${Math.min(taken, slot.min_to_run)} of ${slot.min_to_run} now.\nAs soon as it is full I will send you how to pay here.`);
  }
  const g = GROUP_AR[courseOf(slot)];
  if (ready) {
    return `أهلاً ${seat.name} 👋\nحجزت مقعدك في ${g} ✅\n${slotWhen(slot, seat.timezone)}\n\n` +
      `المجموعة مكتملة 🎉 هبعتلك هنا طريقة الدفع خلال ربع ساعة، فسيبك من الشات ده مفتوح 🙏`;
  }
  return `أهلاً ${seat.name} 👋\nحجزت مقعدك في ${g} ✅\n${slotWhen(slot, seat.timezone)}\n\n` +
    `المجموعة بتبدأ لما نكون ${slot.min_to_run} طلاب. دلوقتي إحنا ${Math.min(taken, slot.min_to_run)} من ${slot.min_to_run}.\n` +
    `أول ما نكتمل هبعتلك هنا مباشرة طريقة الدفع، فسيبك من الشات ده مفتوح 🙏`;
}

export function paymentText(seat: HuSeat, slot: HuSlot): string {
  const course = courseOf(slot);
  const egypt = isEgypt(seat);
  const usd = egypt ? null : huUsdPrice(seat, course);
  const label = egypt ? seat.price_label
    : usd ? (/month/.test(seat.price_label ?? "") ? seat.price_label : `$${usd}`)
    : seat.price_label;
  if (isEn(slot)) {
    const price = label ? `Price: ${label}${/month/.test(label) ? "" : " (4 classes a month)"}\n` : "";
    const how = usd && CLASS_CARD_PAYMENT
      ? `Pay by card here (secure, through Stripe):\n${huPayUrl(seat)}\nYour seat is confirmed as soon as the payment goes through.`
      : `${BANK_EN}\nAfter the transfer, send the receipt here.`;
    return `The group is full 🎉 (${slot.min_to_run} students)\n${slotWhenEn(slot)}\n\n${price}${how}`;
  }
  const price = label ? `المبلغ: ${label}${/month/.test(label) ? "" : " (4 حصص في الشهر)"}\n` : "";
  const how = egypt
    ? `ادفع عن طريق إنستا باي على الرقم:\n${HU_INSTAPAY_NUMBER}\n${VODAFONE_AR}\nوابعت صورة التحويل هنا في الشات.`
    : usd && CLASS_CARD_PAYMENT
    ? `ادفع بالكارت من الرابط ده (آمن عن طريق Stripe):\n${huPayUrl(seat)}\nالمقعد بيتأكد لوحده أول ما الدفع يتم.`
    : `${BANK_AR}\nوبعد التحويل ابعت صورة الإيصال هنا في الشات.`;
  return `المجموعة اكتملت 🎉 (${slot.min_to_run} طلاب)\n${slotWhen(slot, seat.timezone)}\n\n${price}${how}`;
}

/** Classes in one package, from its label, e.g. "$108 · 3 months (12 classes)". */
export const packageClasses = (label: string | null) => Number(/\((\d+) classes\)/.exec(label ?? "")?.[1] ?? 4);

/** The paid classes are used up: what was paid, taken and left, and how to go on.
 * `took` counts only classes Re confirmed. Text in neutral Modern Standard Arabic. */
export function renewalText(seat: HuSeat, slot: HuSlot, paidClasses: number, took: number): string {
  const course = courseOf(slot);
  const card = CLASS_CARD_PAYMENT && !isEgypt(seat) && huUsdPrice(seat, course) !== null;
  const left = Math.max(0, paidClasses - took);
  if (isEn(slot)) {
    return `Hi ${seat.name} 👋\nYour paid classes in the Arabic group are finished.\n\n` +
      `Paid: ${paidClasses} classes\nTaken: ${took}\nLeft: ${left}\n\nTo keep your seat, renew the same package${seat.price_label ? ` (${seat.price_label})` : ""}.\n` +
      (card ? `Pay by card here:\n${huPayUrl(seat)}` : `${BANK_EN}\nAfter the transfer, send the receipt here.`) +
      `\n\nWould you like to change the package or stop here? Just write to us in this chat.`;
  }
  const name = { hungarian: "المجرية", english: "الإنجليزية", arabic: "العربية" }[course];
  // The stored label is in English ("900 EGP · 1 month (4 classes)"); the message is not.
  const classes = packageClasses(seat.price_label);
  const amount = (seat.price_label ?? "").split("·")[0].replace(/EGP|E£/g, "").trim();
  const price = amount ? ` (${classes} ${classes <= 10 ? "حصص" : "حصة"} مقابل ${amount}${isEgypt(seat) ? " جنيه" : ""})` : "";
  return `مرحبًا ${seat.name} 👋\nاكتملت الحصص المدفوعة في مجموعة ${name}.\n\n` +
    `عدد الحصص المدفوعة: ${paidClasses}\nالحصص التي تم حضورها: ${took}\nالمتبقي: ${left}\n\nللاحتفاظ بالمقعد، يمكن تجديد الباقة نفسها${price}.\n` +
    (card ? `الدفع بالبطاقة من هذا الرابط:\n${huPayUrl(seat)}`
      : isEgypt(seat) ? `الدفع عبر إنستا باي على الرقم:\n${HU_INSTAPAY_NUMBER}\n${VODAFONE_AR}\nثم إرسال صورة التحويل هنا.`
      : `${BANK_AR}\nوبعد التحويل يُرسل الإيصال هنا.`) +
    `\n\nلتغيير الباقة أو التوقف، يكفي كتابة ذلك في هذه المحادثة.`;
}

/** The class started and she has not paid yet: the link, and how to pay. */
export function startedUnpaidText(seat: HuSeat, slot: HuSlot): string {
  const egypt = isEgypt(seat);
  const card = CLASS_CARD_PAYMENT && !egypt && huUsdPrice(seat, courseOf(slot)) !== null;
  if (isEn(slot)) {
    return `Hi ${seat.name}, the group has started 🎉\n${slotWhenEn(slot)}${slot.start_date ? `\nFirst class: ${slot.start_date}` : ""}\n\nClass link:\n${slot.meeting_url}\n\n` +
      (card ? `Your payment is still open. Pay by card here:\n${huPayUrl(seat)}` : `Your payment is still open. If you have paid, send the receipt here.${egypt ? "" : `\n${BANK_EN}`}`);
  }
  return `أهلاً ${seat.name}، المجموعة بدأت 🎉\n${slotWhen(slot, seat.timezone)}${slot.start_date ? `\nأول حصة: ${slot.start_date}` : ""}\n\nرابط الحصة:\n${slot.meeting_url}\n\n` +
    (card ? `الدفع لسه ما تمش. ادفع بالكارت من هنا:\n${huPayUrl(seat)}`
      : !egypt ? `الدفع لسه ما تمش.\n${BANK_AR}\nوبعد التحويل ابعت صورة الإيصال هنا في الشات.`
      : `الدفع لسه ما تمش. إنستا باي على الرقم ${HU_INSTAPAY_NUMBER}، وابعت صورة التحويل هنا في الشات.`);
}

export function paidText(seat: HuSeat, slot?: HuSlot | null, started = false): string {
  if (started) {
    return isEn(slot) ? `Payment confirmed, ${seat.name} ✅ Your seat in the Arabic group is yours.`
      : `تم تأكيد دفعك يا ${seat.name} ✅ مقعدك في ${GROUP_AR[courseOf(slot)]} محجوز.`;
  }
  if (isEn(slot)) return `Payment confirmed, ${seat.name} ✅ Your seat in the Arabic group is yours.\nI will send the class link here as soon as the group starts.`;
  return `تم تأكيد دفعك يا ${seat.name} ✅ مقعدك في ${GROUP_AR[courseOf(slot)]} محجوز.\nهبعتلك هنا رابط الحصة أول ما المجموعة تبدأ.`;
}

export function liveText(seat: HuSeat, slot: HuSlot): string {
  const start = slot.start_date ? (isEn(slot) ? `\nFirst class: ${slot.start_date}` : `\nأول حصة: ${slot.start_date}`) : "";
  if (isEn(slot)) {
    const group = slot.telegram_invite_url ? `\nGroup chat on Telegram:\n${slot.telegram_invite_url}` : "";
    return `Payment confirmed, ${seat.name} ✅ and the group has started!\n${slotWhenEn(slot)}${start}\n\nClass link:\n${slot.meeting_url}${group}\n\nYou will get a reminder here before every class.`;
  }
  const group = slot.telegram_invite_url ? `\nجروب المجموعة على تيليجرام:\n${slot.telegram_invite_url}` : "";
  return `تم تأكيد دفعك يا ${seat.name} ✅ والمجموعة بدأت!\n${slotWhen(slot, seat.timezone)}${start}\n\nرابط الحصة:\n${slot.meeting_url}${group}\n\nهيجيلك تذكير قبل كل حصة هنا.`;
}

// A student-suggested class that did not reach min_to_run within 14 days.
export function suggestedClosedText(seat: HuSeat, slot?: HuSlot | null): string {
  const course = courseOf(slot);
  if (isEn(slot)) {
    return `Hi ${seat.name} 🙏\nThe new time suggested for the Arabic group did not fill in two weeks, so it is closed.\n\n` +
      `You can join one of the regular group times: kloversegy.com/${PAGE[course]}#start\nor take private classes at a time that suits you. Write to me here.`;
  }
  return `أهلاً ${seat.name} 🙏\nالموعد الجديد اللي اتقترح لـ${GROUP_AR[course]} ما اكتملش عدده في الأسبوعين، فقفلناه.\n\n` +
    `عندك اختيارين:\n1. تنضم لواحدة من مواعيد المجموعات الأساسية: kloversegy.com/${PAGE[course]}#start\n` +
    `2. تاخد حصص خاصة (Private) في الوقت اللي يناسبك.\n\nاكتبلي هنا اللي يناسبك وأنا أرتبهولك.`;
}

/** The next start of this weekly class at or after `from`, as an instant. */
export function nextStart(slot: HuSlot, from = new Date()): { at: Date; date: string } | null {
  const [h, m] = slot.start_time.split(":").map(Number);
  for (let d = 0; d < 9; d++) {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: slot.timezone }).format(new Date(from.getTime() + d * 86_400_000));
    if (new Date(`${date}T00:00:00Z`).getUTCDay() !== slot.day_of_week) continue;
    if (slot.start_date && date < slot.start_date) continue;
    const guess = Date.parse(`${date}T00:00:00Z`) + (h * 60 + m) * 60_000;
    let at = guess - tzOffsetMs(guess, slot.timezone);
    at = guess - tzOffsetMs(at, slot.timezone);
    if (at >= from.getTime()) return { at: new Date(at), date };
  }
  return null;
}

/** The class date to remind about now: within the next hour and not reminded yet. */
export function reminderDue(slot: HuSlot & { reminded_on?: string | null }, now = new Date()): string | null {
  if (slot.status !== "live" || !slot.meeting_url || !slot.start_date) return null;
  const next = nextStart(slot, now);
  if (!next || next.at.getTime() - now.getTime() > 60 * 60_000 || slot.reminded_on === next.date) return null;
  return next.date;
}

export function reminderText(slot: HuSlot): string {
  const time = slot.start_time.slice(0, 5);
  return isEn(slot)
    ? `Hi everyone 👋\nClass is today at ${time} Cairo time.\nClass link:\n${slot.meeting_url}`
    : `أهلاً بيكم 👋\nالحصة النهارده الساعة ${time} بتوقيت القاهرة.\nرابط الحصة:\n${slot.meeting_url}`;
}
