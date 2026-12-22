// The message that tells a new private student what her bundle is and how to
// pay it. Sent by the bot right after her account is made (telegram-webhook),
// or when Re adds her FIRST bundle later (telegram-private-group, "bundle").
// Renewals are not sent from here: telegram-payment-ask already covers them.
//
// Arabic is masculine (neutral) Standard Arabic: Re's standing rule.

// deno-lint-ignore no-explicit-any
type Db = any;

const PAY_NUMBER = "+20 101 000 3084";
const INSTAPAY_NUMBER = "01126762062";
const SITE = "https://kloversegy.com";

export function bundleNoticeText(b: { total_classes: number; total_price: number; currency: string | null }): string {
  const currency = b.currency || "EGP";
  const how = currency === "EGP"
    ? `ادفع عن طريق فودافون كاش أو فوري على الرقم ${PAY_NUMBER}، أو إنستا باي على الرقم ${INSTAPAY_NUMBER}.`
    : "ستصلك طريقة الدفع من المعلّم.";
  return `باقتك في Klovers: ${b.total_classes} حصص بقيمة ${b.total_price} ${currency} 📦\n${how}\n` +
    `بعد الدفع ادخل إلى حسابك ${SITE}/dashboard واضغط "تمّ الدفع: رفع صورة الإيصال".\n` +
    "ولطلب رابط دخول جديد اكتب /login هنا.";
}

export type BundleNotice = "sent" | "no_bundle" | "paid" | "not_first" | "not_ready" | "failed";

/** Sends the notice to her private chat if she has an account and an unpaid first bundle. */
export async function sendBundleNotice(
  supabase: Db,
  send: (chatId: number, text: string) => Promise<unknown>,
  studentId: string,
): Promise<BundleNotice> {
  const { data: student } = await supabase.from("teacher_students")
    .select("user_id").eq("id", studentId).maybeSingle();
  if (!student?.user_id) return "not_ready";

  const { data: links } = await supabase.from("telegram_links")
    .select("chat_id").eq("teacher_student_id", studentId);
  const chat = (links ?? []).map((l: { chat_id: number | null }) => Number(l.chat_id)).find((c: number) => c > 0);
  if (!chat) return "not_ready";

  const { data: bundles } = await supabase.from("student_bundles")
    .select("total_classes, total_price, currency, paid_on, status, voided_at")
    .eq("student_id", studentId);
  // deno-lint-ignore no-explicit-any
  const real = (bundles ?? []).filter((b: any) => !b.voided_at);
  // deno-lint-ignore no-explicit-any
  const active = real.find((b: any) => (b.status ?? "active") === "active");
  if (!active) return "no_bundle";
  if (real.length > 1) return "not_first";
  if (active.paid_on) return "paid";

  try {
    await send(chat, bundleNoticeText(active));
    return "sent";
  } catch (e) {
    console.error("bundle notice failed", e);
    return "failed";
  }
}
