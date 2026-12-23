// Cron (every 15 minutes, trigger_personal_trial_letters): the letters of the
// Hungarian, English and Arabic free trials. See _shared/personalTrialLetters.ts.
//
// `dry_run` defaults to true, like the Korean trial senders: a bare call lists
// what is due and sends nothing.

import { createClient } from "npm:@supabase/supabase-js@2.57.2";
import { isCronOrAdmin } from "../_shared/cronAuth.ts";
import { sendPersonalTrialLetters } from "../_shared/personalTrialLetters.ts";

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  if (!(await isCronOrAdmin(req, supabase))) return json({ error: "Unauthorized" }, 401);
  let body: { dry_run?: boolean } = {};
  try { body = await req.json(); } catch { /* empty body = dry run */ }
  try {
    const result = await sendPersonalTrialLetters(supabase, { dryRun: body.dry_run !== false });
    console.log("personal-trial-letters:", JSON.stringify(result));
    return json(result);
  } catch (e) {
    console.error("personal-trial-letters failed:", e);
    return json({ error: e instanceof Error ? e.message : String(e) }, 500);
  }
});
