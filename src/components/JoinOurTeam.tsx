import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { logEngagementEvent } from "@/lib/leadTracking";
import { COURSE_LANGUAGES } from "@/lib/courses";
import { languageLabel, useTr } from "@/components/teach/teachCopy";
import TeacherPath from "@/components/teach/TeacherPath";

/**
 * "Growing Our Teaching Team" — the homepage section for prospective
 * teachers, added 21 Oct 2026 alongside the admin-side Teacher Onboarding
 * system (src/components/admin/TeacherOnboardingManager.tsx) and the public
 * application intake (src/pages/TeachWithUsPage.tsx, supabase table
 * teacher_applications).
 *
 * Deliberately NOT routed through logLeadEvent: that function mirrors every
 * call to the Meta Pixel as a `Lead` conversion and to GA4 as
 * `generate_lead` — both feed ad-spend optimisation for STUDENT acquisition
 * (see the big comment on LeadSource in src/lib/leadTracking.ts). A teacher
 * applicant clicking this is not a student lead, and counting it as one
 * would quietly inject fake conversions into that data, the exact mistake
 * that file's own docs warn against for game events. logEngagementEvent
 * (source_type "homepage", like every other section's visibility/scroll
 * tracking in Index.tsx) is pixel-free by construction, so this is safe.
 *
 * Placement: last section before the footer, after every student-facing
 * conversion section and the story beats (MeetTeacher's "Meet Your Teacher"
 * stays about Reham specifically — see that file's own note on why it does
 * not claim a team — so this is a separate, clearly-secondary-audience
 * section, not a rewrite of hers).
 *
 * 23 Dec 2026: opened to every language sold on the site (COURSE_LANGUAGES).
 * A language button opens the application with that language already picked.
 */
const JoinOurTeam = () => {
  const { tr } = useTr();
  const log = (cta_label: string) => { try { logEngagementEvent({ source_type: "homepage", cta_label }); } catch { /* tracking never blocks */ } };

  return (
    <section className="border-t border-border bg-muted/40 py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
          <div>
            <h2 className="mb-4 text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl">
              {tr("Teach your language with Klovers", "التدريس مع كلوفرز", "Ajarkan bahasa Anda bersama Klovers")}
            </h2>
            <p className="mb-7 max-w-prose text-base leading-relaxed text-muted-foreground md:text-lg">
              {tr(
                "New to teaching or years into it, there is a path for you. Pick your language to start.",
                "المجال مفتوح للمعلم الجديد ولصاحب الخبرة، ولكل منهما مسار مناسب. البداية من اختيار اللغة.",
                "Baru mulai mengajar atau sudah bertahun-tahun, ada jalur untuk Anda. Pilih bahasa Anda untuk mulai.",
              )}
            </p>
            <div className="mb-7 grid max-w-md grid-cols-2 gap-2.5">
              {COURSE_LANGUAGES.map((c) => (
                <Link
                  key={c.key} to={`/teach-with-us?language=${c.key}#apply`} onClick={() => log(`join_team_${c.key}`)}
                  className="flex min-h-12 items-center justify-between gap-2 rounded-xl border-2 border-border bg-card px-4 text-base font-semibold text-foreground transition-colors hover:border-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-2"
                >
                  {languageLabel(c.key, tr)}
                  <ArrowRight className="h-4 w-4 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
                </Link>
              ))}
            </div>
            <Button size="lg" asChild className="h-12 gap-2 rounded-full px-8 text-base font-bold">
              <Link to="/teach-with-us" onClick={() => log("join_team_cta")}>
                {tr("Apply to teach with us", "التقديم للتدريس معنا", "Lamar untuk mengajar bersama kami")}
                <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <div className="rounded-3xl border border-border bg-card p-6 md:p-8"><TeacherPath /></div>
        </div>
      </div>
    </section>
  );
};

export default JoinOurTeam;
