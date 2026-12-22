import { supabase } from "@/integrations/supabase/client";

/**
 * After a payment is approved: a private student's package, weekly times, book
 * and Telegram confirmation (pay-later function; other plans are skipped there).
 */
export async function runPrivateConfirmed(enrollmentId: string): Promise<void> {
  try {
    await supabase.functions?.invoke("pay-later", { body: { enrollment_id: enrollmentId, action: "confirmed" } });
  } catch (err) {
    console.warn("[private confirmed]", err);
  }
}

/** The bot link when a private student's Telegram is not connected, else null. */
export async function fetchTelegramConnectUrl(): Promise<string | null> {
  try {
    const { data } = (await supabase.functions?.invoke("pay-later", { body: { action: "telegram" } })) ?? {};
    return (data as { url?: string | null } | undefined)?.url ?? null;
  } catch {
    return null;
  }
}

/** Tells the teacher a receipt was uploaded. Failure never blocks the student. */
export async function alertReceiptUploaded(enrollmentId: string): Promise<void> {
  try {
    await supabase.functions?.invoke("pay-later", { body: { enrollment_id: enrollmentId, action: "receipt" } });
  } catch (err) {
    console.warn("[receipt alert]", err);
  }
}
