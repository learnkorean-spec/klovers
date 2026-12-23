/**
 * Everything a teacher does without a login (23 Dec 2026).
 *
 *   submit   save an application, email the applicant a private link
 *   get      what the private page shows for that link
 *   save     bio, time zone and weekly free times (accepted teachers)
 *   photo    profile photo (accepted teachers)
 *   review   tick "materials reviewed" for one course
 *   welcome  admin only: email the link after accepting
 *
 * The link's token is the only key, so it is never returned to someone who
 * only knows an email address: a second application from the same address
 * gets its link again by email.
 */
import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";
import { authorizationError, authorizeRequest } from "../_shared/authorize.ts";
import { FROM_EMAIL, REPLY_TO_EMAIL } from "../_shared/sender.ts";
import {
  availabilityReady, buildTeacherEmail, cleanAvailability, cleanTimezone, parseApplication, profileReady, UUID_RE,
} from "../_shared/teacherOnboarding.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const hits = new Map<string, number[]>();
function limited(key: string, max: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > max;
}

const linkFor = (token: string) => `https://kloversegy.com/teach-with-us/my/${token}`;

async function sendLink(
  db: SupabaseClient, kind: "received" | "accepted",
  to: { email: string; full_name: string; ui_language: string }, token: string,
): Promise<boolean> {
  const key = Deno.env.get("RESEND_API_KEY");
  if (!key) { console.error("RESEND_API_KEY not set"); return false; }
  const mail = buildTeacherEmail(kind, to.ui_language, to.full_name, linkFor(token));
  let ok = false, id: string | null = null, problem: string | null = null;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM_EMAIL, reply_to: REPLY_TO_EMAIL, to: [to.email], ...mail }),
    });
    const body = await res.json().catch(() => ({}));
    ok = res.ok;
    id = body?.id ?? null;
    if (!ok) problem = JSON.stringify(body).slice(0, 500);
  } catch (e) {
    problem = String(e).slice(0, 500);
  }
  const { error } = await db.from("email_logs").insert({
    template: `teacher_${kind}`, to_email: to.email, to_name: to.full_name,
    status: ok ? "sent" : "failed", resend_id: id, error: problem,
  });
  if (error) console.error("email_logs insert:", error.message);
  if (problem) console.error("teacher email failed:", problem);
  return ok;
}

async function ring(db: SupabaseClient, message: string) {
  const { error } = await db.from("admin_notifications").insert({ message: message.slice(0, 270), type: "teacher_application" });
  if (error) console.error("admin_notifications insert:", error.message);
}

const TEACHER_COLS = "id, full_name, status, track, photo_url, bio, timezone, availability";

async function findTeacher(db: SupabaseClient, token: string) {
  const { data, error } = await db.from("teachers").select(TEACHER_COLS).eq("onboarding_token", token).maybeSingle();
  if (error) throw error;
  return data;
}

async function teacherView(db: SupabaseClient, teacher: Record<string, unknown>) {
  const [steps, progress, courses] = await Promise.all([
    db.from("teacher_onboarding_steps").select("id, key, title_en, title_ar, scope, owner, sort_order").eq("is_active", true).order("sort_order"),
    db.from("teacher_onboarding_progress").select("step_id, course_level_key, is_done").eq("teacher_id", teacher.id),
    db.from("teacher_course_progress").select("course_level_key, status").eq("teacher_id", teacher.id),
  ]);
  for (const r of [steps, progress, courses]) if (r.error) throw r.error;
  const byId = new Map((steps.data ?? []).map((s) => [s.id, s]));
  const { id: _id, ...shown } = teacher;
  return {
    kind: "teacher",
    teacher: shown,
    courses: courses.data ?? [],
    steps: (progress.data ?? []).filter((p) => byId.has(p.step_id)).map((p) => {
      const s = byId.get(p.step_id)!;
      return { key: s.key, title_en: s.title_en, title_ar: s.title_ar, scope: s.scope, owner: s.owner, sort_order: s.sort_order, course: p.course_level_key, done: p.is_done };
    }).sort((a, b) => a.sort_order - b.sort_order),
  };
}

/** Set one of the teacher's own steps, and tell Re once they are all done. */
async function setStep(db: SupabaseClient, teacher: { id: string; full_name: string }, key: string, course: string, done: boolean) {
  const { data: own, error } = await db.from("teacher_onboarding_steps").select("id, key").eq("owner", "teacher").eq("is_active", true);
  if (error) throw error;
  const step = (own ?? []).find((s) => s.key === key);
  if (!step) return;
  const { data: changed, error: uErr } = await db.from("teacher_onboarding_progress")
    .update({ is_done: done, completed_at: done ? new Date().toISOString() : null })
    .eq("teacher_id", teacher.id).eq("step_id", step.id).eq("course_level_key", course).eq("is_done", !done).select("id");
  if (uErr) throw uErr;
  if (!done || !changed?.length) return;
  const { count, error: cErr } = await db.from("teacher_onboarding_progress").select("id", { count: "exact", head: true })
    .eq("teacher_id", teacher.id).eq("is_done", false).in("step_id", (own ?? []).map((s) => s.id));
  if (cErr) throw cErr;
  if (count === 0) await ring(db, `Teacher ${teacher.full_name} finished their own steps. Your steps are next.`);
}

function decodeImage(v: unknown): { bytes: Uint8Array; type: string; ext: string } | null {
  if (typeof v !== "string" || v.length > 1_400_000) return null;
  let bytes: Uint8Array;
  try { bytes = Uint8Array.from(atob(v), (c) => c.charCodeAt(0)); } catch { return null; }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return { bytes, type: "image/jpeg", ext: "jpg" };
  return null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  try {
    const body = await req.json();
    const action = String(body.action ?? "");

    if (action === "welcome") {
      const auth = await authorizeRequest(req, "admin");
      if (!auth.ok) return authorizationError(auth, corsHeaders);
      if (!UUID_RE.test(String(body.teacher_id))) return json({ error: "teacher" }, 400);
      const { data: t, error } = await auth.serviceClient.from("teachers")
        .select("id, email, full_name, ui_language, onboarding_token").eq("id", body.teacher_id).maybeSingle();
      if (error) throw error;
      if (!t) return json({ error: "teacher" }, 404);
      const sent = await sendLink(auth.serviceClient, "accepted", t, t.onboarding_token);
      if (sent) {
        const { error: uErr } = await auth.serviceClient.from("teachers").update({ welcome_sent_at: new Date().toISOString() }).eq("id", t.id);
        if (uErr) console.error("welcome_sent_at:", uErr.message);
      }
      return json({ sent });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    if (limited(`${action === "submit" ? "s" : "r"}:${ip}`, action === "submit" ? 4 : 40)) return json({ error: "busy" }, 429);
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

    if (action === "submit") {
      // Hidden field: a bot fills it, gets a success answer, nothing is saved.
      if (typeof body.website === "string" && body.website.trim()) return json({ ok: true });
      const parsed = parseApplication(body);
      if (!parsed.ok) return json({ error: "missing", missing: parsed.missing }, 400);

      const { data: open, error: oErr } = await db.from("teacher_applications")
        .select("id, email, full_name, ui_language, access_token, link_sent_at")
        .eq("email", parsed.row.email).in("status", ["new", "reviewing"]).limit(1).maybeSingle();
      if (oErr) throw oErr;
      if (open) {
        const recent = open.link_sent_at && Date.now() - Date.parse(open.link_sent_at) < 3_600_000;
        if (!recent && await sendLink(db, "received", open, open.access_token)) {
          const { error } = await db.from("teacher_applications").update({ link_sent_at: new Date().toISOString() }).eq("id", open.id);
          if (error) console.error("link_sent_at:", error.message);
        }
        return json({ ok: true, already: true });
      }

      const { data: app, error } = await db.from("teacher_applications").insert(parsed.row)
        .select("id, email, full_name, ui_language, access_token").single();
      if (error) throw error;
      await ring(db, `New teacher application: ${app.full_name} (${parsed.row.languages.map((l) => l.replace(/^other:/, "")).join(", ")})`);
      const emailed = await sendLink(db, "received", app, app.access_token);
      if (emailed) {
        const { error: uErr } = await db.from("teacher_applications").update({ link_sent_at: new Date().toISOString() }).eq("id", app.id);
        if (uErr) console.error("link_sent_at:", uErr.message);
      }
      return json({ ok: true, token: app.access_token, emailed });
    }

    const token = String(body.token ?? "");
    if (!UUID_RE.test(token)) return json({ error: "not_found" }, 404);
    const teacher = await findTeacher(db, token);

    if (action === "get") {
      if (teacher && teacher.status !== "offboarded") return json(await teacherView(db, teacher));
      const { data: app, error } = await db.from("teacher_applications")
        .select("full_name, status, languages, course_levels, created_at").eq("access_token", token).maybeSingle();
      if (error) throw error;
      return app ? json({ kind: "application", application: app }) : json({ error: "not_found" }, 404);
    }

    if (!teacher || teacher.status === "offboarded") return json({ error: "not_found" }, 404);

    if (action === "save") {
      const patch: Record<string, unknown> = {};
      if (typeof body.bio === "string") patch.bio = body.bio.trim().slice(0, 600) || null;
      if (body.availability !== undefined) {
        patch.availability = cleanAvailability(body.availability);
        patch.timezone = cleanTimezone(body.timezone) ?? teacher.timezone;
      }
      if (!Object.keys(patch).length) return json({ error: "empty" }, 400);
      const { error } = await db.from("teachers").update(patch).eq("id", teacher.id);
      if (error) throw error;
    } else if (action === "photo") {
      const img = decodeImage(body.image);
      if (!img) return json({ error: "image" }, 400);
      const path = `teachers/${teacher.id}/${crypto.randomUUID()}.${img.ext}`;
      const up = await db.storage.from("avatars").upload(path, img.bytes, { contentType: img.type });
      if (up.error) throw up.error;
      const { error } = await db.from("teachers")
        .update({ photo_url: db.storage.from("avatars").getPublicUrl(path).data.publicUrl }).eq("id", teacher.id);
      if (error) throw error;
    } else if (action === "review") {
      await setStep(db, teacher, "curriculum_review", String(body.course ?? "").slice(0, 60), body.done === true);
    } else {
      return json({ error: "action" }, 400);
    }

    const fresh = (await findTeacher(db, token))!;
    if (action !== "review") {
      await setStep(db, fresh, "profile_ready", "", profileReady(fresh));
      await setStep(db, fresh, "availability_set", "", availabilityReady(fresh));
    }
    return json(await teacherView(db, fresh));
  } catch (e) {
    console.error("teacher-onboarding:", e);
    return json({ error: "server" }, 500);
  }
});
