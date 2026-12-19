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
  pay_due_at: string | null; link_code: string;
};

export function slotWhen(slot: HuSlot): string {
  const [hh, mm] = slot.start_time.split(":").map(Number);
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const part = hh < 12 ? "الصبح" : hh < 17 ? "العصر" : "بالليل";
  const clock = `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${part}`;
  const zone = slot.timezone === "Africa/Cairo" ? "بتوقيت القاهرة" : `(${slot.timezone})`;
  return `كل ${DAY_AR[slot.day_of_week]} ${clock} ${zone}، ${slot.duration_min} دقيقة`;
}

export function huPayUrl(seat: HuSeat): string {
  return `https://ewtdgpbybkceokfohhyg.supabase.co/functions/v1/hu-group-checkout?c=${encodeURIComponent(seat.link_code)}`;
}

export function isEgypt(seat: HuSeat): boolean {
  const c = (seat.country ?? "").toLowerCase();
  return /egypt|مصر/.test(c) || /egp/i.test(seat.price_label ?? "");
}

export function confirmText(seat: HuSeat, slot: HuSlot, taken: number): string {
  return `أهلاً ${seat.name} 👋\nحجزت مقعدك في مجموعة المجرية ✅\n${slotWhen(slot)}\n\n` +
    `المجموعة بتبدأ لما نكون ${slot.min_to_run} طلاب. دلوقتي إحنا ${Math.min(taken, slot.min_to_run)} من ${slot.min_to_run}.\n` +
    `أول ما نكتمل هبعتلك هنا مباشرة طريقة الدفع، فسيبك من الشات ده مفتوح 🙏`;
}

export function paymentText(seat: HuSeat, slot: HuSlot): string {
  const price = seat.price_label ? `المبلغ: ${seat.price_label} (4 حصص في الشهر)\n` : "";
  const how = isEgypt(seat)
    ? `ادفع على فودافون كاش أو فوري أو إنستا باي على الرقم:\n${HU_PAY_NUMBER}\nوابعت صورة التحويل هنا في الشات.`
    : `ادفع بالكارت من الرابط ده (آمن عن طريق Stripe):\n${huPayUrl(seat)}\nالمقعد بيتأكد لوحده أول ما الدفع يتم.`;
  return `المجموعة اكتملت 🎉 (${slot.min_to_run} طلاب)\n${slotWhen(slot)}\n\n${price}${how}\n\n` +
    `عندك 48 ساعة، وبعدها المقعد بيتحرر لحد تاني.`;
}

export function reminderText(seat: HuSeat): string {
  return `تذكير بسيط ${seat.name} 🙏\nباقي حوالي 24 ساعة على تحرير مقعدك في مجموعة المجرية. لو دفعت ابعت صورة التحويل هنا، ولو عندك أي مشكلة اكتبلي.`;
}

export function releasedText(seat: HuSeat): string {
  return `${seat.name}، مقعدك في مجموعة المجرية اتحرر لأن مهلة الدفع خلصت. لو لسه عايز تكمل ادخل على kloversegy.com/learn-hungarian واحجز تاني وهنرجعلك على طول.`;
}

export function liveText(seat: HuSeat, slot: HuSlot): string {
  const start = slot.start_date ? `\nأول حصة: ${slot.start_date}` : "";
  const group = slot.telegram_invite_url ? `\nجروب المجموعة على تيليجرام:\n${slot.telegram_invite_url}` : "";
  return `تم تأكيد دفعك يا ${seat.name} ✅ والمجموعة بدأت!\n${slotWhen(slot)}${start}\n\nرابط الحصة:\n${slot.meeting_url}${group}\n\nهيجيلك تذكير قبل كل حصة هنا.`;
}

// A student-suggested class that did not reach min_to_run within 14 days.
export function suggestedClosedText(seat: HuSeat): string {
  return `أهلاً ${seat.name} 🙏\nالموعد الجديد اللي اتقترح لمجموعة المجرية ما اكتملش عدده في الأسبوعين، فقفلناه.\n\n` +
    `عندك اختيارين:\n1. تنضم لواحدة من مواعيد المجموعات الأساسية: kloversegy.com/learn-hungarian#start\n` +
    `2. تاخد حصص خاصة (Private) في الوقت اللي يناسبك.\n\nاكتبلي هنا اللي يناسبك وأنا أرتبهولك.`;
}
