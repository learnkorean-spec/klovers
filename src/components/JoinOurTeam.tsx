import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import SubjectField from "@/components/teach/SubjectField";
import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import rehamPhoto from "@/assets/reham-welcome.jpg";
import { deT } from "@/i18n/deRuntime";
import { TEACHING_YEARS_COUNT, toArabicDigits } from "@/lib/trustFigures";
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
 * A language button opens the application with that language already picked;
 * the field below them takes any other language or subject (24 Dec 2026).
 *
 * Every reason listed is something the site already does (weekly free times,
 * booking and reminders, the practice class, the signed agreement). Do not add
 * a pay figure or a reply time here unless Re has stated it.
 */
const JoinOurTeam = () => {
  const { tr, language } = useTr();
  const log = (cta_label: string) => { try { logEngagementEvent({ source_type: "homepage", cta_label }); } catch { /* tracking never blocks */ } };
  const navigate = useNavigate();
  const [subject, setSubject] = useState("");
  const startWithSubject = () => {
    if (subject.trim().length < 2) return;
    log("join_team_other");
    navigate(`/teach-with-us?subject=${encodeURIComponent(subject.trim())}#apply`);
  };
  const years = TEACHING_YEARS_COUNT;
  const reasons: { icon: KloverIconName; title: string; body: string }[] = [
    {
      icon: "game-time-dates", title: tr("You choose your times", "اختيار المواعيد بحرية", "Anda memilih waktu sendiri"),
      body: tr("Set your free hours each week and change them when life changes.", "تحديد الساعات المتاحة أسبوعيًا، مع إمكانية تعديلها عند الحاجة.", "Atur jam luang tiap minggu dan ubah saat perlu."),
    },
    {
      icon: "calendar-check", title: tr("You teach, we organise", "التدريس عليك والتنظيم علينا", "Anda mengajar, kami mengatur"),
      body: tr("Booking, reminders and class links run through Klovers.", "الحجز والتذكير وروابط الحصص من خلال كلوفرز.", "Pemesanan, pengingat, dan tautan kelas diurus Klovers."),
    },
    {
      icon: "books-stack", title: tr("You never start alone", "استعداد كامل قبل البداية", "Anda tidak mulai sendirian"),
      body: tr("Course materials and a practice class with us come first.", "مواد المستوى وحصة تجريبية معنا قبل الحصة الأولى.", "Materi kursus dan kelas latihan bersama kami lebih dulu."),
    },
  ];

  return (
    <section className="border-t border-border bg-muted/40 py-14 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-x-14">
            {/* Phones read heading, photo, reasons; from md the photo is its own column. */}
            <div className="md:self-end">
              <h2 className="mb-3 text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl">
                {tr("Teach what you know with Klovers", "التدريس مع كلوفرز", "Ajarkan keahlian Anda bersama Klovers")}
              </h2>
              <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
                {tr("Live online classes, group or private. New and experienced teachers are both welcome.",
                  "حصص مباشرة أونلاين، جماعية أو فردية. المجال مفتوح للمعلم الجديد ولصاحب الخبرة.",
                  "Kelas online langsung, grup atau privat. Pengajar baru maupun berpengalaman sama-sama diterima.")}
              </p>
            </div>
            <figure className="md:col-start-1 md:row-span-2 md:row-start-1 overflow-hidden rounded-3xl border border-border bg-card">
              <img
                src={rehamPhoto} width={640} height={750} loading="lazy" decoding="async"
                alt={tr("Reham, teacher at Klovers", "ريهام، معلمة في كلوفرز", "Reham, pengajar di Klovers")}
                className="aspect-[4/3] w-full object-cover object-[50%_18%] md:aspect-[5/6]"
              />
              <figcaption className="p-4 text-sm leading-relaxed text-foreground md:p-5 md:text-base">
                <strong className="font-bold">{tr("Meet Reham first.", "البداية مع ريهام.", "Kenalan dulu dengan Reham.")}</strong>{" "}
                {language === "ar"
                  ? `تدرّس الكورية منذ ${toArabicDigits(years)} عامًا، وترافق كل معلم جديد في الاستعداد.`
                  : language === "id"
                    ? `Ia mengajar bahasa Korea selama ${years} tahun dan mendampingi persiapan setiap pengajar baru.`
                    : deT`She has taught Korean for ${years} years and gets every new teacher ready.`}
              </figcaption>
            </figure>
            <div className="md:self-start">
              <ul className="mb-7 space-y-4">
                {reasons.map((r) => (
                  <li key={r.icon} className="flex items-start gap-4">
                    <KloverIcon name={r.icon} className="h-12 w-12" />
                    <span>
                      <span className="block font-bold text-foreground">{r.title}</span>
                      <span className="block text-sm leading-relaxed text-muted-foreground md:text-base">{r.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <p id="teach-pick" className="mb-3 text-base font-bold text-foreground">
                {tr("What do you teach?", "ما اللغة أو المجال؟", "Apa yang Anda ajarkan?")}
              </p>
              <div role="group" aria-labelledby="teach-pick" className="grid grid-cols-2 gap-2.5">
                {COURSE_LANGUAGES.map((c) => (
                  <Link
                    key={c.key} to={`/teach-with-us?language=${c.key}#apply`} onClick={() => log(`join_team_${c.key}`)}
                    className="group flex min-h-14 items-center justify-between gap-2 rounded-xl border border-charcoal/30 bg-klovers-yellow px-4 text-base font-bold text-charcoal shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-2"
                  >
                    {languageLabel(c.key, tr)}
                    <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <div className="mt-4">
                <SubjectField
                  value={subject} onChange={setSubject} onSubmit={startWithSubject}
                  label={tr("Another language or subject", "لغة أخرى أو مجال آخر", "Bahasa atau bidang lain")}
                  button={
                    <Button type="button" className="h-12 rounded-xl px-5 text-base font-bold" onClick={startWithSubject} disabled={subject.trim().length < 2}>
                      {tr("Start", "ابدأ", "Mulai")}
                    </Button>
                  }
                />
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {tr("Pay is agreed in writing before your first class.",
                  "يُتفق على الأجر كتابةً قبل الحصة الأولى.",
                  "Bayaran disepakati tertulis sebelum kelas pertama.")}
              </p>
            </div>
          </div>
          <div className="mt-10 border-t border-border pt-8 md:mt-14 md:pt-10"><TeacherPath layout="row" /></div>
        </div>
      </div>
    </section>
  );
};

export default JoinOurTeam;
