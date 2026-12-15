// Trial letters carry kloversegy.com/class/<token> instead of the raw room, so
// that pressing it records attendance (public.join_trial_class) and then opens
// the room. Anything that cannot be matched to a booking is left as it was.
const SITE = "https://kloversegy.com";

// deno-lint-ignore no-explicit-any
export async function useTrialJoinLink(supabase: any, payload: Record<string, unknown>): Promise<void> {
  try {
    if (!String(payload.template ?? "").startsWith("trial")) return;
    const links = [payload.meeting_url, payload.class_link_url].filter(Boolean) as string[];
    if (!links.length) return;
    let query = supabase.from("trial_bookings").select("confirmation_token");
    if (payload.booking_id) {
      query = query.eq("id", payload.booking_id);
    } else {
      query = query
        .eq("email", String(payload.email ?? ""))
        .eq("meeting_url", links[0])
        .gte("starts_at", new Date(Date.now() - 3 * 3600_000).toISOString());
    }
    const { data } = await query.limit(1);
    const token = data?.[0]?.confirmation_token;
    if (!token) return;
    if (payload.meeting_url) payload.meeting_url = `${SITE}/class/${token}`;
    if (payload.class_link_url) payload.class_link_url = `${SITE}/class/${token}`;
  } catch (e) {
    console.error("trial join link not applied:", e instanceof Error ? e.message : String(e));
  }
}
