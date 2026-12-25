import { deT } from "@/i18n/deRuntime";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";
import type { MyCourse } from "@/lib/courseClasses";
import { COURSE_LANGUAGES } from "@/lib/courses";
import { homeFor, type LearningLanguage } from "@/lib/learning";
import { supabase } from "@/integrations/supabase/client";
import { Loader2 } from "lucide-react";
import LevelConfirmBanner from "@/components/LevelConfirmBanner";
import { withTimeout } from "@/lib/withTimeout";

const StudentDashboard = lazy(() => import("./StudentDashboard"));
const FirstVisit = lazy(() => import("@/components/FirstVisit"));
const MyLessonsPage = lazy(() => import("./MyLessonsPage"));

/**
 * Which dashboard /dashboard means.
 *
 * The student dashboard is a Korean course: a Hangul vocabulary card, a Korean
 * textbook, a Discover Korea gallery, a Korean level. Klovers also teaches
 * English, and showing that page to an English student is not a cosmetic
 * mismatch — it is the wrong product.
 *
 * `profiles.track` is derived from the teaching roster's own `subject` by a
 * trigger, so nobody types it twice and it cannot drift from what Re recorded.
 * Anything that is not explicitly 'english' lands on the Korean dashboard,
 * which is what every existing student is.
 *
 * The read is deliberately narrow — one column, one row. Whatever it returns,
 * only one of the two chunks is ever fetched, so an English student never
 * downloads the Korean dashboard's bundle.
 *
 * `LevelConfirmBanner` is mounted here rather than inside StudentDashboard
 * because that file is 63 KB and the contents API takes whole files — the same
 * reason the language getter lives in levels.ts. It renders above the dashboard
 * and decides for itself whether it has anything to ask; on the English track
 * it is not rendered at all, because the level it confirms is a Korean one.
 *
 * 23 Dec 2026: every language works this way now. `my_course()` says whether she
 * studies Korean and which other language she has a booking, a group seat or a
 * roster row in. With both, she lands on Korean with a link to the other;
 * ?course= opens either one.
 *
 * 24 Dec 2026 (Re): the first sign-in asks which course she is interested in
 * and how she wants to start (FirstVisit). Only someone with no course at all,
 * and once: the answer is user_metadata.course_intent.
 */
const DashboardRouter = () => {
  const [params] = useSearchParams();
  const asked = params.get("course");
  const { language } = useLanguage();
  const [mine, setMine] = useState<MyCourse | null>(null);

  const [track, setTrack] = useState<"korean" | "english" | null>(null);

  // Where a new account that chose another language belongs.
  const [elsewhere, setElsewhere] = useState<string | null>(null);

  const [ask, setAsk] = useState<{ learning: LearningLanguage | null } | null>(null);
  const [round, setRound] = useState(0);
  const answered = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        // The try/catch alone only guards against a call that rejects; it
        // does nothing for one that hangs without ever settling (the 17 Oct
        // 2026 outage failure mode), which would leave a student on this
        // spinner forever. withTimeout turns that into the same fallback
        // path as an explicit error below.
        const { data: sessionData, error: sessionError } = await withTimeout(supabase.auth.getSession(), 8000, "session");
        if (sessionError) throw sessionError;
        const session = sessionData.session;
        if (!session) { if (!cancelled) setTrack("korean"); return; }

        const own = await withTimeout(
          Promise.resolve((supabase as any).rpc("my_course")) as Promise<{ data: MyCourse | null; error: { message: string } | null }>,
          8000,
          "my course",
        ).catch((e: unknown) => ({ data: null, error: { message: String(e) } }));
        if (own.error) console.error("[DashboardRouter] my_course:", own.error.message);
        if (own.data?.other) {
          if (!cancelled) { setMine(own.data); setTrack("korean"); }
          return;
        }

        if (!own.error && own.data && !own.data.korean && !answered.current && !session.user.user_metadata?.course_intent) {
          // The cached session may be older than an answer given on another device.
          const fresh = await withTimeout(supabase.auth.getUser(), 8000, "user").catch(() => null);
          const meta = fresh?.data?.user?.user_metadata;
          if (meta && !meta.course_intent) {
            if (!cancelled) setAsk({ learning: meta.learning_language ?? null });
            return;
          }
        }

        // Only someone with no enrollment is moved: an existing Korean student
        // keeps her dashboard whatever she answered.
        const home = homeFor(session.user.user_metadata?.learning_language);
        if (home !== "/dashboard") {
          const { count, error: countError } = await withTimeout(
            supabase.from("enrollments").select("id", { count: "exact", head: true }).eq("user_id", session.user.id),
            8000,
            "enrollment count",
          );
          if (!countError && count === 0) { if (!cancelled) setElsewhere(home); return; }
        }

        const { data, error } = await withTimeout(
          supabase
            .from("profiles")
            .select("track")
            .eq("user_id", session.user.id)
            .maybeSingle(),
          8000,
          "track lookup",
        );
        if (error) throw error;
        if (cancelled) return;
        setTrack((data as { track?: string } | null)?.track === "english" ? "english" : "korean");
      } catch (err) {
        // A failed lookup must not leave a student on a spinner. The Korean
        // dashboard is the one every current student wants, so it is the
        // fallback — but the reason is logged rather than swallowed, because
        // "everyone silently became Korean" is exactly the kind of failure that
        // otherwise goes unnoticed for months.
        console.error("[DashboardRouter] could not read profiles.track:", err);
        if (!cancelled) setTrack("korean");
      }
    };
    load();
    return () => { cancelled = true; };
  }, [round]);

  const spinner = (
    <div role="status" aria-label="Loading" className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
      <span className="sr-only">Loading…</span>
    </div>
  );

  if (elsewhere) return <Navigate to={elsewhere} replace />;

  if (ask) {
    return (
      <Suspense fallback={spinner}>
        <FirstVisit
          learning={ask.learning}
          onDone={() => { answered.current = true; setAsk(null); setRound((n) => n + 1); }}
        />
      </Suspense>
    );
  }

  if (track === null) return spinner;

  if (mine?.other && asked !== "korean" && (!mine.korean || asked === mine.other)) {
    return (
      <Suspense fallback={spinner}>
        <MyLessonsPage course={mine.other} seats={mine.seats.filter((s) => s.course === mine.other)} />
      </Suspense>
    );
  }

  if (track === "english") {
    return (
      <Suspense fallback={spinner}>
        <MyLessonsPage />
      </Suspense>
    );
  }

  return (
    <>
      {mine?.other && (
        <p className="pt-20 text-center text-sm">
          <Link to={`/dashboard?course=${mine.other}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
            {language === "ar"
              ? `افتح لوحة ${COURSE_LANGUAGES.find((l) => l.key === mine.other)?.ar}`
              : deT`Open my ${COURSE_LANGUAGES.find((l) => l.key === mine.other)?.en} dashboard`}
          </Link>
        </p>
      )}
      <LevelConfirmBanner />
      <Suspense fallback={spinner}>
        <StudentDashboard />
      </Suspense>
    </>
  );
};

export default DashboardRouter;
