/**
 * True when an edge function answered that card payments are paused (see
 * supabase/functions/_shared/cardPayments.ts). functions.invoke hides the body
 * of a non-2xx reply inside error.context.
 */
export async function isCardClosed(data: unknown, error: unknown): Promise<boolean> {
  if ((data as { error?: string } | null)?.error === "card_closed") return true;
  const context = (error as { context?: Response } | null)?.context;
  if (!context || typeof context.clone !== "function") return false;
  try {
    return (await context.clone().json())?.error === "card_closed";
  } catch {
    return false;
  }
}
