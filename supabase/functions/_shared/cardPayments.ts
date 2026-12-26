/**
 * Card payments are open only while stripe-webhook can record them. Without
 * STRIPE_WEBHOOK_SECRET it refuses every Stripe event, so a student would pay
 * and get no class, book or seat. Every function that opens a Stripe payment
 * page asks this first.
 */
export const cardPaymentsOpen = (): boolean => !!Deno.env.get("STRIPE_WEBHOOK_SECRET");

/** The error code the site turns into "card payment is paused, message us". */
export const CARD_CLOSED = "card_closed";
