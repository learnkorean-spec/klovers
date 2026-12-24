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

// One read brings the teacher, their courses and every step. The database is
// small and shared with the reminder jobs, so each round trip here costs the
// teacher a second or more: read once, write in parallel, answer from memory.
const TEACHER_SELECT = `id, full_name, status, track, photo_url, bio, timezone, availability,
  courses:teacher_course_progress(course_level_key, status),
  progress:teacher_onboarding_progress(id, course_level_key, is_done,
    step:teacher_onboarding_steps(key, title_en, title_ar, scope, owner, sort_order, is_active))`;

interface Step { key: string; title_en: string; title_ar: string; scope: string; owner: string; sort_order: number; is_active: boolean }
interface Teacher {
  id: string; full_name: string; status: string; track: string; photo_url: string | null; bio: string | null;
  timezone: string | null; availability: unknown;
  courses: { course_level_key: string; status: string }[];
  progress: { id: string; course_level_key: string; is_done: boolean; step: Step }[];
}

async function findTeacher(db: SupabaseClient, column: "onboarding_token" | "id", value: string): Promise<Teacher | null> {
  const { data, error } = await db.from("teachers").select(TEACHER_SELECT).eq(column, value).maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const t = data as unknown as Teacher;
  return { ...t, progress: t.progress.filter((p) => p.step?.is_active) };
}

function teacherView({ id: _id, courses, progress, ...shown }: Teacher) {
  return {
    kind: "teacher",
    teacher: shown,
    courses,
    steps: progress.map(({ step: s, course_level_key, is_done }) => ({
      key: s.key, title_en: s.title_en, title_ar: s.title_ar, scope: s.scope, owner: s.owner, sort_order: s.sort_order,
      course: course_level_key, done: is_done,
    })).sort((a, b) => a.sort_order - b.sort_order),
  };
}

/** Tick or untick the teacher's own steps, in memory and in the table. Tells Re once they are all done. */
async function setSteps(db: SupabaseClient, t: Teacher, want: (key: string, course: string) => boolean | undefined) {
  const own = t.progress.filter((p) => p.step.owner === "teacher");
  const changed = own.filter((p) => { const w = want(p.step.key, p.course_level_key); return w !== undefined && w !== p.is_done; });
  if (!changed.length) return;
  for (const p of changed) p.is_done = !p.is_done;
  await Promise.all([true, false].map(async (done) => {
    const ids = changed.filter((p) => p.is_done === done).map((p) => p.id);
    if (!ids.length) return;
    const { error } = await db.from("teacher_onboarding_progress")
      .update({ is_done: done, completed_at: done ? new Date().toISOString() : null }).in("id", ids);
    if (error) throw error;
  }));
  if (own.every((p) => p.is_done)) await ring(db, `Teacher ${t.full_name} finished their own steps. Your steps are next.`);
}

/** The steps that follow from what is saved, not from a tick. */
const savedSteps = (t: Teacher) => (key: string) =>
  key === "profile_ready" ? profileReady(t) : key === "availability_set" ? availabilityReady(t) : undefined;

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
      // The application may already carry free times: count that step as done.
      const synced = findTeacher(auth.serviceClient, "id", t.id)
        .then((full) => full && setSteps(auth.serviceClient, full, savedSteps(full)))
        .catch((e) => console.error("steps on welcome:", e));
      const [sent] = await Promise.all([sendLink(auth.serviceClient, "accepted", t, t.onboarding_token), synced]);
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
      const names = parsed.row.languages.map((l) => l.replace(/^other:/, "")).map((l) => l[0].toUpperCase() + l.slice(1));
      const [emailed] = await Promise.all([
        sendLink(db, "received", app, app.access_token),
        ring(db, `New teacher application: ${app.full_name} (${names.join(", ")})`),
      ]);
      if (emailed) {
        const { error: uErr } = await db.from("teacher_applications").update({ link_sent_at: new Date().toISOString() }).eq("id", app.id);
        if (uErr) console.error("link_sent_at:", uErr.message);
      }
      return json({ ok: true, token: app.access_token, emailed });
    }

    const token = String(body.token ?? "");
    if (!UUID_RE.test(token)) return json({ error: "not_found" }, 404);
    const teacher = await findTeacher(db, "onboarding_token", token);

    if (action === "get") {
      if (teacher && teacher.status !== "offboarded") return json(teacherView(teacher));
      const { data: app, error } = await db.from("teacher_applications")
        .select("full_name, status, languages, course_levels, created_at").eq("access_token", token).maybeSingle();
      if (error) throw error;
      return app ? json({ kind: "application", application: app }) : json({ error: "not_found" }, 404);
    }

    if (!teacher || teacher.status === "offboarded") return json({ error: "not_found" }, 404);

    const patch: Partial<Pick<Teacher, "bio" | "availability" | "timezone" | "photo_url">> = {};
    if (action === "save") {
      if (typeof body.bio === "string") patch.bio = body.bio.trim().slice(0, 600) || null;
      if (body.availability !== undefined) {
        patch.availability = cleanAvailability(body.availability);
        patch.timezone = cleanTimezone(body.timezone) ?? teacher.timezone;
      }
      if (!Object.keys(patch).length) return json({ error: "empty" }, 400);
    } else if (action === "photo") {
      const img = decodeImage(body.image);
      if (!img) return json({ error: "image" }, 400);
      const path = `teachers/${teacher.id}/${crypto.randomUUID()}.${img.ext}`;
      const up = await db.storage.from("avatars").upload(path, img.bytes, { contentType: img.type });
      if (up.error) throw up.error;
      patch.photo_url = db.storage.from("avatars").getPublicUrl(path).data.publicUrl;
    } else if (action === "review") {
      const course = String(body.course ?? "");
      await setSteps(db, teacher, (key, c) => (key === "curriculum_review" && c === course ? body.done === true : undefined));
      return json(teacherView(teacher));
    } else {
      return json({ error: "action" }, 400);
    }

    const { error: saveErr } = await db.from("teachers").update(patch).eq("id", teacher.id);
    if (saveErr) throw saveErr;
    Object.assign(teacher, patch);
    await setSteps(db, teacher, savedSteps(teacher));
    return json(teacherView(teacher));
  } catch (e) {
    console.error("teacher-onboarding:", e);
    return json({ error: "server" }, 500);
  }
});
