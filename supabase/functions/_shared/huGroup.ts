// Hungarian group classes: the texts the bot sends and the small helpers both
// the webhook (/start <code>) and the 15-minute job (hu-group-followups) use.
// Re, 19 Dec 2026: student picks a class, the bot catches them on Telegram at
// that moment, asks for payment when 3 are in, links go out when she goes live.

// Same number as MANUAL_PAY_NUMBER in src/lib/siteConfig.ts (Vodafone Cash / Fawry / InstaPay).
export const HU_PAY_NUMBER = "+20 101 000 3084";

const DAY_AR = ["الأحد", "الاتنين", "التلات", "الأربع", "الخميس", "الجمعة", "السبت"];

export type HuSlot = {
  id: string; name: string; day_of_week: number; start_time: string; timezone: string;
  duration_min: number; capacity: number; min_to_run: number; status: string;
  kind?: string; expires_at?: string | null;
  meeting_url: string | null; telegram_invite_url: string | null; start_date: string | null;
};
export type HuSeat = {
  id: string; slot_id: string; name: string; contact: string; country: string | null;
  chat_id: number | null; status: string; price_label: string | null;
  pay_due_at: string | null; link_code: string; timezone?: string | null;
};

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
// src/components/HungarianPricing.tsx and the same countries as tierCountries
// in src/lib/stripePrices.ts (plus the English names Intl.DisplayNames gives
// for UAE, Korea and Turkey, which the suggest-a-time form stores).
const HU_GROUP_USD = { local: 32, regional: 40, global: 60 } as const;
const HU_TIER_COUNTRIES: Record<keyof typeof HU_GROUP_USD, string[]> = {
  local: ["Egypt", "Morocco", "Tunisia", "Algeria", "Libya", "Jordan", "Lebanon", "Iraq", "Syria", "Sudan", "Yemen"],
  regional: ["Malaysia", "Indonesia", "Thailand", "Vietnam", "Philippines", "India", "Pakistan", "Brazil", "Mexico", "Colombia", "Argentina", "Turkey", "Türkiye"],
  global: ["UAE", "United Arab Emirates", "Saudi Arabia", "Qatar", "Bahrain", "Oman", "Kuwait", "United States", "United Kingdom", "Germany", "France", "Canada", "Australia", "Japan", "South Korea", "Korea", "China"],
};

/** USD group price for a seat outside Egypt, from its country first (the
 * label is sent by the browser), then from its "$NN" label. null when neither
 * is known: the bot then says Re will send the method, as before. */
export function huUsdPrice(seat: Pick<HuSeat, "country" | "price_label">): number | null {
  const c = (seat.country ?? "").trim().toLowerCase();
  for (const [tier, list] of Object.entries(HU_TIER_COUNTRIES)) {
    if (list.some((x) => x.toLowerCase() === c)) return HU_GROUP_USD[tier as keyof typeof HU_GROUP_USD];
  }
  const m = /\$\s*(\d+)/.exec(seat.price_label ?? "");
  const usd = m ? Number(m[1]) : NaN;
  return (Object.values(HU_GROUP_USD) as number[]).includes(usd) ? usd : null;
}

export function confirmText(seat: HuSeat, slot: HuSlot, taken: number): string {
  if (slot.status === "live" || taken >= slot.min_to_run) {
    return `أهلاً ${seat.name} 👋\nحجزت مقعدك في مجموعة المجرية ✅\n${slotWhen(slot, seat.timezone)}\n\n` +
      `المجموعة مكتملة 🎉 هبعتلك هنا طريقة الدفع خلال ربع ساعة، فسيبك من الشات ده مفتوح 🙏`;
  }
  return `أهلاً ${seat.name} 👋\nحجزت مقعدك في مجموعة المجرية ✅\n${slotWhen(slot, seat.timezone)}\n\n` +
    `المجموعة بتبدأ لما نكون ${slot.min_to_run} طلاب. دلوقتي إحنا ${Math.min(taken, slot.min_to_run)} من ${slot.min_to_run}.\n` +
    `أول ما نكتمل هبعتلك هنا مباشرة طريقة الدفع، فسيبك من الشات ده مفتوح 🙏`;
}

export function paymentText(seat: HuSeat, slot: HuSlot): string {
  const egypt = isEgypt(seat);
  const usd = egypt ? null : huUsdPrice(seat);
  const label = egypt ? seat.price_label : usd ? `$${usd}` : seat.price_label;
  const price = label ? `المبلغ: ${label} (4 حصص في الشهر)\n` : "";
  const how = egypt
    ? `ادفع على فودافون كاش أو فوري أو إنستا باي على الرقم:\n${HU_PAY_NUMBER}\nوابعت صورة التحويل هنا في الشات.`
    : usd
    ? `ادفع بالكارت من الرابط ده (آمن عن طريق Stripe):\n${huPayUrl(seat)}\nالمقعد بيتأكد لوحده أول ما الدفع يتم.`
    : `هنبعتلك هنا طريقة الدفع المناسبة لبلدك خلال وقت قصير، وبعدها ابعت صورة التحويل هنا في الشات.`;
  return `المجموعة اكتملت 🎉 (${slot.min_to_run} طلاب)\n${slotWhen(slot, seat.timezone)}\n\n${price}${how}\n\n` +
    `عندك 48 ساعة، وبعدها المقعد بيتحرر لحد تاني.`;
}

export function paidText(seat: HuSeat): string {
  return `تم تأكيد دفعك يا ${seat.name} ✅ مقعدك في مجموعة المجرية محجوز.\nهبعتلك هنا رابط الحصة أول ما المجموعة تبدأ.`;
}

export function reminderText(seat: HuSeat): string {
  const card = !isEgypt(seat) && huUsdPrice(seat) !== null;
  return `تذكير بسيط ${seat.name} 🙏\nباقي حوالي 24 ساعة على تحرير مقعدك في مجموعة المجرية. ` +
    (card
      ? `تقدر تدفع بالكارت من هنا:\n${huPayUrl(seat)}\nولو عندك أي مشكلة اكتبلي.`
      : `لو دفعت ابعت صورة التحويل هنا، ولو عندك أي مشكلة اكتبلي.`);
}

export function releasedText(seat: HuSeat): string {
  return `${seat.name}، مقعدك في مجموعة المجرية اتحرر لأن مهلة الدفع خلصت. لو لسه عايز تكمل ادخل على kloversegy.com/learn-hungarian واحجز تاني وهنرجعلك على طول.`;
}

export function liveText(seat: HuSeat, slot: HuSlot): string {
  const start = slot.start_date ? `\nأول حصة: ${slot.start_date}` : "";
  const group = slot.telegram_invite_url ? `\nجروب المجموعة على تيليجرام:\n${slot.telegram_invite_url}` : "";
  return `تم تأكيد دفعك يا ${seat.name} ✅ والمجموعة بدأت!\n${slotWhen(slot, seat.timezone)}${start}\n\nرابط الحصة:\n${slot.meeting_url}${group}\n\nهيجيلك تذكير قبل كل حصة هنا.`;
}

// A student-suggested class that did not reach min_to_run within 14 days.
export function suggestedClosedText(seat: HuSeat): string {
  return `أهلاً ${seat.name} 🙏\nالموعد الجديد اللي اتقترح لمجموعة المجرية ما اكتملش عدده في الأسبوعين، فقفلناه.\n\n` +
    `عندك اختيارين:\n1. تنضم لواحدة من مواعيد المجموعات الأساسية: kloversegy.com/learn-hungarian#start\n` +
    `2. تاخد حصص خاصة (Private) في الوقت اللي يناسبك.\n\nاكتبلي هنا اللي يناسبك وأنا أرتبهولك.`;
}
