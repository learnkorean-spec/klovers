// The "Pay later" button on /pay/:id (private and group bookings). Signed-in student,
// her own unpaid enrollment only. The work is in _shared/payLater.ts.
// action "confirmed" runs after the payment is approved (admin or the owner).
// action "receipt" tells Re a receipt is waiting; "telegram" returns the bot
// link for a signed-in student who has not connected it (no enrollment_id).

import { authorizationError, authorizeRequest } from "../_shared/authorize.ts";
import {
  alertReceipt, applyExtraDays, ENROLLMENT_COLUMNS, runConfirmed, runPayLater, telegramConnectUrl,
} from "../_shared/payLater.ts";
import { runGroupConfirmed, runGroupPayLater } from "../_shared/groupPayLater.ts";
import { cardBooking } from "../_shared/cardPayLater.ts";
import { coursePrivateBooking } from "../_shared/coursePrivate.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  // The server itself may run one booking again (its own key, enrollment_id only).
  const fromServer = req.headers.get("authorization") === `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`;
  const auth = await authorizeRequest(req, fromServer ? "service" : "authenticated");
  if (!auth.ok) return authorizationError(auth, corsHeaders);
  const supabase = auth.serviceClient;

  let id = "";
  let action = "";
  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
    id = String(body.enrollment_id ?? "");
    action = String(body.action ?? "");
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (fromServer && !["", "confirmed"].includes(action)) return json({ error: "Not available" }, 400);
  if (action === "telegram") {
    try {
      return json({ url: await telegramConnectUrl(supabase, auth.user!.id) });
    } catch (err) {
      console.error("telegram link failed", err);
      return json({ error: "Could not complete" }, 500);
    }
  }
  // A card payer has no enrollment yet: keep her booking as an unpaid one first.
  if (action === "card") {
    try {
      const made = await cardBooking(supabase, auth.user!.id, body);
      if (!made) return json({ error: "Booking details are incomplete" }, 400);
      id = made;
      action = "";
    } catch (err) {
      console.error("card booking failed", err);
      return json({ error: "Could not complete" }, 500);
    }
  }
  // English, Arabic, Hungarian private: the booking is made here, priced here.
  if (action === "course_private") {
    try {
      const made = await coursePrivateBooking(supabase, auth.user!.id, body);
      if ("error" in made) return json({ error: made.error }, made.error === "time_taken" ? 409 : 400);
      if (body.pay_now === true) return json({ status: "booked", enrollment_id: made.id });
      id = made.id;
      action = "";
    } catch (err) {
      console.error("course booking failed", err);
      return json({ error: "Could not complete" }, 500);
    }
  }
  if (!UUID.test(id)) return json({ error: "enrollment_id is required" }, 400);

  const { data: e } = await supabase.from("enrollments")
    .select(ENROLLMENT_COLUMNS).eq("id", id).is("deleted_at", null).maybeSingle();
  const env = { url: Deno.env.get("SUPABASE_URL")!, serviceKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")! };

  if (e && action === "confirmed") {
    if (!fromServer && e.user_id !== auth.user?.id) {
      const { data: role } = await supabase.from("user_roles")
        .select("role").eq("user_id", auth.user?.id).eq("role", "admin").maybeSingle();
      if (!role) return json({ error: "Enrollment not found" }, 404);
    }
    if (e.approval_status !== "APPROVED" || e.payment_status !== "PAID") {
      return json({ status: "skipped" });
    }
    try {
      if (e.plan_type === "group") return json(await runGroupConfirmed(supabase, e, env));
      if (e.plan_type !== "private") return json({ status: "skipped" });
      return json(await runConfirmed(supabase, e, env));
    } catch (err) {
      console.error("confirm follow-up failed", err);
      return json({ error: "Could not complete" }, 500);
    }
  }

  if (!e || (!fromServer && e.user_id !== auth.user?.id)) return json({ error: "Enrollment not found" }, 404);
  if (action === "receipt") {
    if (e.approval_status !== "UNDER_REVIEW") return json({ status: "skipped" });
    return json(await alertReceipt(supabase, e));
  }
  if (!["private", "group"].includes(e.plan_type) || e.payment_status === "PAID" || e.approval_status !== "PENDING_PAYMENT") {
    return json({ error: "Pay later is not available for this enrollment" }, 409);
  }

  try {
    // The pay page asks for the total, with any extra weekly days on it.
    if (e.payment_method !== "card" && action === "quote") return json({ quote: await applyExtraDays(supabase, e) });
    if (e.plan_type === "group") return json(await runGroupPayLater(supabase, e, env));
    return json(await runPayLater(supabase, e, env));
  } catch (err) {
    console.error("pay-later failed", err);
    return json({ error: "Could not complete" }, 500);
  }
});
