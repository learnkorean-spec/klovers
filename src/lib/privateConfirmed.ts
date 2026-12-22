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
