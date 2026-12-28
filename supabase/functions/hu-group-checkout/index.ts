// Card payment for a Hungarian group seat (students outside Egypt).
// The Telegram message links here with the seat's secret link_code. Each visit
// makes a fresh Stripe Checkout session (they expire after 24h, the seat's
// payment window is 48h) and redirects to it. The Stripe webhook marks the seat
// paid (stripe-webhook, product_type "hu_group"). Egypt pays manually instead.
import Stripe from "https://esm.sh/stripe@18.5.0";
import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { BANK_EN, CLASS_CARD_PAYMENT, PAY_WHATSAPP } from "../_shared/bankPay.ts";
import { courseOf, huUsdPrice, isEgypt } from "../_shared/huGroup.ts";

const SITE = "https://kloversegy.com";

function page(msg: string, status = 400) {
  return new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:system-ui;max-width:28rem;margin:4rem auto;padding:0 1rem"><p>${msg}</p><p><a href="${SITE}">kloversegy.com</a></p>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

Deno.serve(async (req) => {
  const code = new URL(req.url).searchParams.get("c") ?? "";
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(code)) return page("Invalid link.");

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: seat } = await supabase.from("hu_group_seats")
    .select("id, name, status, country, price_label, slot_id, renewal_asked_at").eq("link_code", code).maybeSingle();
  if (!seat) return page("Invalid link.", 404);
  // An active seat pays again only after the renewal message (24 Dec 2026).
  const renewal = seat.status === "active" && !!seat.renewal_asked_at;
  if (!renewal && (seat.status === "paid" || seat.status === "active")) return page("This seat is already paid. Thank you!", 200);
  if (!renewal && seat.status !== "payment_due") return page("This seat is not open for payment right now. Please message us on Telegram.", 409);

  if (isEgypt(seat as any)) return page("Egypt pays by InstaPay. Please check the Telegram message.", 409);
  // Country first (a suggested-class seat has no label), label second.
  const { data: slot } = await supabase.from("hu_group_slots").select("name, course_language").eq("id", seat.slot_id).maybeSingle();
  const course = courseOf(slot);
  // Cards are off for now: an older message may still carry this link.
  if (!CLASS_CARD_PAYMENT) {
    return page(`${BANK_EN.split("\n")[0]} <a href="${PAY_WHATSAPP}">WhatsApp</a>. Your seat stays saved.`, 200);
  }
  const usd = huUsdPrice(seat, course);
  if (!usd) return page("We could not work out your price. Please message us on Telegram.", 409);
  // Without this secret stripe-webhook refuses every event: the money would be
  // taken and nothing recorded. No payment page until it is set (28 Dec 2026).
  if (!Deno.env.get("STRIPE_WEBHOOK_SECRET")) {
    console.error("STRIPE_WEBHOOK_SECRET is not configured: card checkout is closed");
    return page("Card payment is not available right now. Please message us on Telegram and we will send you another way to pay. Your seat stays saved.", 503);
  }
  const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", { apiVersion: "2025-08-27.basil" });
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: [{
      quantity: 1,
      price_data: {
        currency: "usd",
        unit_amount: usd * 100,
        product_data: { name: `Klovers ${course === "hungarian" ? "Hungarian" : course === "english" ? "English" : "Arabic"} group class (${/month/.test(seat.price_label ?? "") ? seat.price_label : "4 classes a month"})${slot?.name ? `: ${slot.name}` : ""}` },
      },
    }],
    metadata: { product_type: "hu_group", hu_seat_id: seat.id },
    payment_intent_data: { metadata: { product_type: "hu_group", hu_seat_id: seat.id } },
    success_url: `${SITE}/learn-${course}?paid=1`,
    cancel_url: `${SITE}/learn-${course}`,
  });
  return Response.redirect(session.url!, 303);
});
