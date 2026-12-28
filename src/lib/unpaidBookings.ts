import { INSTAPAY_NUMBER } from "@/lib/siteConfig";

/** A booking that is not paid yet, as the Today queue shows it. */
export interface UnpaidBooking {
  id: string;
  name: string;
  phone: string | null;
  plan_type: string;
  duration: number;
  classes_included: number;
  amount: number;
  currency: string | null;
  course_language: string | null;
  approval_status: string;
  receipt_url: string | null;
  admin_notes: string | null;
  created_at: string;
}

const COURSE_AR: Record<string, string> = { korean: "الكورية", english: "الإنجليزية", arabic: "العربية", hungarian: "الهنغارية" };

export const paysByBank = (b: Pick<UnpaidBooking, "currency">) => (b.currency || "EGP") !== "EGP";

/** The one thing that moves this booking on. */
export function nextStep(b: UnpaidBooking): string {
  if (b.receipt_url) return "Receipt is in. Check it and approve.";
  return paysByBank(b) ? "Send the bank account details" : "Waiting for InstaPay";
}

/** WhatsApp text, ready to send. Bank details are never written by the site: Re adds them herself. */
export function payMessage(b: UnpaidBooking): string {
  const first = b.name.trim().split(/\s+/)[0] || "";
  const english = /\[lang (en|de|zh|id)\]/.test(b.admin_notes ?? "");
  const amount = `${Number(b.amount).toLocaleString("en-US")} ${b.currency || "EGP"}`;
  const link = `https://kloversegy.com/pay/${b.id}`;
  const course = b.course_language || "korean";
  if (english) {
    const how = paysByBank(b) ? "Payment is by bank transfer. The account details are:\n" : `You can pay by InstaPay to ${INSTAPAY_NUMBER}.`;
    return `Hi ${first}, thank you for booking ${course[0].toUpperCase()}${course.slice(1)} classes on Klovers.\nPackage: ${b.classes_included} classes, ${amount}.\n${how}\nAfter paying, please upload the receipt here: ${link}`;
  }
  const how = paysByBank(b) ? "الدفع بتحويل بنكي، وبيانات الحساب هي:\n" : `يمكن الدفع بإنستا باي على الرقم ${INSTAPAY_NUMBER}.`;
  return `مرحبًا ${first}، شكرًا للحجز في حصص ${COURSE_AR[course] ?? "اللغة"} على Klovers.\nالباقة: ${b.classes_included} حصص، ${amount}.\n${how}\nبعد الدفع يُرفع الإيصال من هنا: ${link}`;
}
