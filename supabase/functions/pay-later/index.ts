// The "Pay later" button on /pay/:id (private bookings). Signed-in student,
// her own unpaid enrollment only. The work is in _shared/payLater.ts.

import { authorizationError, authorizeRequest } from "../_shared/authorize.ts";
import { applyExtraDays, ENROLLMENT_COLUMNS, runPayLater } from "../_shared/payLater.ts";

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

  const auth = await authorizeRequest(req, "authenticated");
  if (!auth.ok) return authorizationError(auth, corsHeaders);
  const supabase = auth.serviceClient;

  let id = "";
  let action = "";
  try {
    const body = await req.json();
    id = String(body.enrollment_id ?? "");
    action = String(body.action ?? "");
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (!UUID.test(id)) return json({ error: "enrollment_id is required" }, 400);

  const { data: e } = await supabase.from("enrollments")
    .select(ENROLLMENT_COLUMNS).eq("id", id).is("deleted_at", null).maybeSingle();
  if (!e || e.user_id !== auth.user?.id) return json({ error: "Enrollment not found" }, 404);
  if (e.plan_type !== "private" || e.payment_status === "PAID" || e.approval_status !== "PENDING_PAYMENT") {
    return json({ error: "Pay later is not available for this enrollment" }, 409);
  }

  try {
    // The pay page asks for the total, with any extra weekly days on it.
    if (action === "quote") return json({ quote: await applyExtraDays(supabase, e) });
    return json(await runPayLater(supabase, e, {
      url: Deno.env.get("SUPABASE_URL")!,
      serviceKey: Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    }));
  } catch (err) {
    console.error("pay-later failed", err);
    return json({ error: "Could not complete" }, 500);
  }
});
