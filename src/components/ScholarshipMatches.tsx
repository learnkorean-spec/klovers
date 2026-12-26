import { de, deT } from "@/i18n/deRuntime";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Lock, GraduationCap, CheckCircle2, Clock } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { KOREA_SCHOLARSHIPS } from "@/constants/koreaScholarships";
import { getLevelShortLabel } from "@/constants/levels";
import { usePublishedScholarshipArticle } from "@/hooks/usePublishedScholarshipArticle";
import {
  countReachable,
  matchScholarships,
  monthsBetween,
  studyTimeline,
  type DegreeIntent,
  type MatchRow,
} from "@/lib/scholarshipMatch";

/**
 * "Which scholarships can your level reach?" — the payoff screen of the
 * placement test, and the same block on the dashboard.
 *
 * THE ONE THING THIS COMPONENT IS CAREFUL ABOUT
 *
 * The FACTS are public and the MATCH is gated. A signed-out visitor sees the
 * six programme names — they are on /scholarships in both languages anyway —
 * and sees a lock where the verdict would be. Locking the names would be
 * pretending information is scarce when it is not; locking the verdict is the
 * honest version of "make an account and we will tell you which ones are
 * yours".
 *
 * WHY IT ASKS ONE QUESTION FIRST
 *
 * The level alone cannot decide: GKS-undergraduate is for school leavers and
 * disqualifies anyone holding a degree, KOICA is for serving officials, and the
 * exchange needs enrolment at a partner university. Guessing the stage would
 * mean telling people they qualify for programmes that explicitly exclude
 * them, so the stage is asked — four chips, one tap — and remembered in
 * localStorage. Nothing is written to the database, so this needs no migration.
 *
 * WHAT IT NEVER DOES: promise a place. `ready` means "nothing in this
 * programme's own rules is stopping you at this level"; every programme still
 * needs a file, and two of them are competitive. The card says so, and the
 * obligations are printed even in the ready state.
 */

const DEGREE_KEY = "klovers_scholarship_degree";

const DEGREE_OPTIONS: { id: DegreeIntent; ar: string; en: string; id_: string }[] = [
  { id: "school", ar: "طالب في الثانوية", en: "At school", id_: "Masih sekolah" },
  { id: "enrolled", ar: "طالب جامعي", en: "At university", id_: "Kuliah" },
  { id: "bachelor", ar: "خريج جامعي", en: "Graduate", id_: "Lulusan" },
  { id: "master", ar: "دراسات عليا", en: "Postgraduate", id_: "Pascasarjana" },
];

function readStoredDegree(): DegreeIntent | null {
  try {
    const raw = localStorage.getItem(DEGREE_KEY);
    return DEGREE_OPTIONS.some((o) => o.id === raw) ? (raw as DegreeIntent) : null;
  } catch {
    // A browser refusing storage costs the visitor one tap, not the answer.
    return null;
  }
}

interface Props {
  /** The level the placement test wrote: "hangul" | "l1" … "l6". */
  levelKey: string;
  /** Signed-in learners see the verdict; visitors see the lock. */
  signedIn: boolean;
  /** Shown under the heading so the reader knows what is being matched. */
  levelLabel?: string;
}

const STATUS_STYLE: Record<MatchRow["status"], { ar: string; en: string; id_: string; className: string }> = {
  ready: { ar: "متاح لمستواك", en: "Open to you", id_: "Terbuka untukmu", className: "bg-klovers-green text-charcoal" },
  needs: { ar: "يحتاج خطوة", en: "Needs a step", id_: "Perlu satu langkah", className: "bg-klovers-yellow text-charcoal" },
  not_for_you: { ar: "غير متاح لك الآن", en: "Not for you yet", id_: "Belum untukmu", className: "border border-charcoal/25 text-charcoal/70" },
};

const ScholarshipMatches = ({ levelKey, signedIn, levelLabel }: Props) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const t = (ar: string, en: string, id?: string) => (isAr ? ar : isId ? (id ?? de(en)) : de(en));
  const [degree, setDegree] = useState<DegreeIntent | null>(readStoredDegree);

  const rows = useMemo(
    () => (degree ? matchScholarships({ levelKey, degree }) : []),
    [degree, levelKey],
  );

  const choose = (id: DegreeIntent) => {
    setDegree(id);
    try {
      localStorage.setItem(DEGREE_KEY, id);
    } catch {
      /* not worth a toast: the answer is on screen either way */
    }
  };

  const reachable = rows.length ? countReachable(rows) : 0;

  /**
   * A dashboard student can reach this block without a level on their profile
   * — older accounts, or one who never took the test. Matching against nothing
   * would print six programmes and no answer, so the block asks for the test
   * instead of pretending to have matched anything.
   */
  const hasLevel = monthsBetween(levelKey, "l1") !== null;
  const timeline = studyTimeline(levelKey);
  const guides = usePublishedScholarshipArticle();
  const guideSlug = isAr ? guides.ar : language === "de" ? "studium-in-suedkorea-fuer-deutsche" : de(guides.en);
  if (!hasLevel) {
    return (
      <section className="rounded-xl border border-border bg-card p-4 space-y-3 text-start">
        <div className="flex items-start gap-2">
          <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <h3 className="font-semibold text-sm">
              {t(
                "أي منح كوريا يستطيع مستواك الوصول إليها؟",
                "Which Korean scholarships can your level reach?",
                "Beasiswa Korea mana yang bisa dicapai levelmu?",
              )}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {t(
                "لا يوجد مستوى محسوب في حسابك بعد. اختبار تحديد المستوى مجاني، وبعد نتيجته تظهر المنح التي تناسبك مباشرة هنا.",
                "There is no level on your account yet. The placement test is free, and your result turns this block into the programmes that fit you.",
                "Belum ada level di akunmu. Tes penempatan gratis, dan hasilnya langsung mengubah blok ini menjadi daftar beasiswa yang cocok untukmu.",
              )}
            </p>
          </div>
        </div>
        <Button asChild size="sm" className="w-full">
          <Link to={isAr ? "/ar/placement-test" : "/placement-test"}>
            {t("اختبار تحديد المستوى المجاني", "Take the free placement test", "Ikuti tes penempatan gratis")}
          </Link>
        </Button>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-border bg-card p-4 space-y-4 text-start">
      <div className="flex items-start gap-2">
        <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
        <div>
          <h3 className="font-semibold text-sm">
            {t(
              "أي منح كوريا يستطيع مستواك الوصول إليها؟",
              "Which Korean scholarships can your level reach?",
              "Beasiswa Korea mana yang bisa dicapai levelmu?",
            )}
          </h3>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {levelLabel
              ? t(
                  `محسوبة على مستواك: ${levelLabel}. ثانية واحدة لمعرفة مرحلتك، ثم نعرض المنح التي تناسبك.`,
                  deT`Worked out from your level: ${levelLabel}. One tap for your stage, then we show which ones fit.`,
                  `Dihitung dari levelmu: ${levelLabel}. Satu ketukan untuk tahapanmu, lalu kami tunjukkan mana yang cocok.`,
                )
              : t(
                  "ثانية واحدة لمعرفة مرحلتك، ثم نعرض المنح التي تناسبها.",
                  "One tap for your stage, then we show which ones fit.",
                  "Satu ketukan untuk tahapanmu, lalu kami tunjukkan mana yang cocok.",
                )}
          </p>
        </div>
      </div>

      {/* The months that are TRUE for everyone. Most of these programmes ask
          for no Korean at application, so a learner would see "0 months" almost
          everywhere; this is the number that is always real and always ours —
          24 classes a level at one class a week — and it is labelled as the
          Klovers timeline, never as a requirement of anybody's scholarship. */}
      {timeline && (
        <p className="rounded-lg bg-muted/50 p-3 text-xs leading-relaxed">
          <span className="font-bold">
            {timeline.nextKey
              ? t("خطتك في كلوفرز: ", "Your Klovers timeline: ", "Garis waktu Klovers kamu: ")
              : t("أنت في أعلى درجة في المسار. ", "You are at the top of the ladder. ", "Kamu sudah di level tertinggi. ")}
          </span>
          {timeline.nextKey &&
            t(
              `من ${getLevelShortLabel(timeline.currentKey, "ar")} إلى ${getLevelShortLabel(timeline.nextKey, "ar")} في نحو ${timeline.monthsToNext} شهور، المستوى ٢٤ حصة، وحصة واحدة في الأسبوع.`,
              deT`from ${de(getLevelShortLabel(timeline.currentKey, "en"))} to ${de(getLevelShortLabel(timeline.nextKey, "en"))} in about ${timeline.monthsToNext} months: a level is 24 classes, one class a week.`,
              `dari ${getLevelShortLabel(timeline.currentKey, "en")} ke ${getLevelShortLabel(timeline.nextKey, "en")} dalam sekitar ${timeline.monthsToNext} bulan: satu level adalah 24 kelas, satu kelas per minggu.`,
            )}
          {!timeline.nextKey &&
            t(
              "والمسار كامل من الهانغول حتى المستوى السادس.",
              "The full path runs from Hangul to Level 6.",
              "Jalur lengkapnya berjalan dari Hangul sampai Level 6.",
            )}
        </p>
      )}

      {/* The one question the level cannot answer. */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {t("أنت الآن", "You are", "Kamu sekarang")}
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEGREE_OPTIONS.map((o) => {
            const active = degree === o.id;
            return (
              <button
                key={o.id}
                type="button"
                onClick={() => choose(o.id)}
                aria-pressed={active}
                className={`h-11 rounded-full px-4 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 ${
                  active ? "bg-primary text-primary-foreground" : "border border-border hover:border-primary/60"
                }`}
              >
                {isAr ? o.ar : isId ? o.id_ : de(o.en)}
              </button>
            );
          })}
        </div>
      </div>

      {degree && (
        <>
          {signedIn ? (
            <p className="text-sm font-semibold">
              {t(
                `${reachable} من ${KOREA_SCHOLARSHIPS.length} منح مفتوحة لمستواك ومرحلتك.`,
                deT`${reachable} of ${KOREA_SCHOLARSHIPS.length} programmes are open to your level and stage.`,
                `${reachable} dari ${KOREA_SCHOLARSHIPS.length} program terbuka untuk level dan tahapanmu.`,
              )}
            </p>
          ) : (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
              <p className="text-sm font-semibold flex items-center gap-2">
                <Lock className="h-4 w-4" aria-hidden="true" />
                {t(
                  `${reachable} من ${KOREA_SCHOLARSHIPS.length} منح تناسب مستواك`,
                  deT`${reachable} of ${KOREA_SCHOLARSHIPS.length} programmes fit your level`,
                  `${reachable} dari ${KOREA_SCHOLARSHIPS.length} program cocok dengan levelmu`,
                )}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t(
                  "الأسماء والمعلومات الرسمية متاحة للجميع على صفحة المنح. أما أي منحة تناسبك بالتحديد، وكم يفصلك عنها، فتظهر في حسابك.",
                  "The names and the official facts are public on the scholarships page. Which one specifically is yours, and how far off it is, appears in your account.",
                  "Nama dan fakta resminya terbuka untuk umum di halaman beasiswa. Mana yang cocok untukmu secara spesifik, dan seberapa jauh lagi, muncul di akunmu.",
                )}
              </p>
            </div>
          )}

          <ul className="space-y-2">
            {KOREA_SCHOLARSHIPS.map((programme) => {
              const row = rows.find((r) => r.id === programme.id);
              if (!row) return null;
              const status = STATUS_STYLE[row.status];
              return (
                <li key={programme.id} className="rounded-lg border border-border p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{programme.name[isAr ? "ar" : "en"]}</span>
                    {signedIn ? (
                      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${status.className}`}>
                        {isAr ? status.ar : isId ? status.id_ : de(status.en)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-semibold text-muted-foreground">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        {t("بعد التسجيل", "After sign-in", "Setelah masuk akun")}
                      </span>
                    )}
                  </div>

                  {signedIn && (
                    <div className="mt-2 space-y-2">
                      <p className="flex items-start gap-2 text-xs text-muted-foreground">
                        {row.monthsToLanguage === null ? (
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        ) : row.monthsToLanguage === 0 ? (
                          // Neon green is a FILL, never text (brand palette): the
                          // tick's body is green, the glyph on it is charcoal.
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 fill-klovers-green text-charcoal" aria-hidden="true" />
                        ) : (
                          <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        )}
                        <span>
                          {row.monthsToLanguage === null
                            ? t("لا يوجد مستوى محسوب بعد.", "No level to measure from yet.", "Belum ada level untuk diukur.")
                            : row.monthsToLanguage === 0
                              ? t("اللغة ليست العقبة: ", "The language is not the obstacle: ", "Bahasa bukan kendalanya: ")
                              : t(
                                  `يحتاج نحو ${row.monthsToLanguage} شهرًا من الدراسة للوصول إلى المستوى المطلوب. `,
                                  deT`About ${row.monthsToLanguage} months of study to reach the level asked for. `,
                                  `Sekitar ${row.monthsToLanguage} bulan belajar untuk mencapai level yang disyaratkan. `,
                                )}
                          {de(row.languageReason[isAr ? "ar" : "en"])}
                        </span>
                      </p>
                      {row.blockers[isAr ? "ar" : "en"].length > 0 && (
                        <ul className="space-y-1 ps-5">
                          {row.blockers[isAr ? "ar" : "en"].map((line) => (
                            <li key={line} className="list-disc text-xs text-muted-foreground">
                              {de(line)}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>

          <p className="text-xs text-muted-foreground">
            {t(
              "«متاح لمستواك» تعني أن قواعد البرنامج نفسها لا تمنعك في هذه المرحلة، لا أنها قبول مضمون. الملف مطلوب في كل الحالات، وبعض البرامج تنافسية.",
              "“Open to you” means the programme's own rules do not stop you at this stage, not that you are accepted. Every programme needs a file, and some are competitive.",
              "“Terbuka untukmu” berarti aturan program itu sendiri tidak menghalangimu pada tahap ini, bukan berarti kamu sudah diterima. Setiap program tetap butuh berkas pendaftaran, dan sebagian bersifat kompetitif.",
            )}
          </p>

          <Button asChild size="sm" variant="outline" className="w-full">
            <Link to={isAr ? "/ar/scholarships" : "/scholarships"}>
              {t(
                "البرامج الستة بالتفصيل مع المصادر الرسمية",
                "All six programmes, with the official sources",
                "Keenam program lengkap dengan sumber resminya",
              )}
            </Link>
          </Button>
        </>
      )}

      {/* The journal, once it is actually there (see the hook): the link exists
          only while `blog_posts.published` says so, so the draft article cannot
          produce a 404. Outside the `degree &&` block on purpose — reading is
          not gated, and a visitor deciding whether to sign in is exactly who
          should be able to read the full guide first. */}
      {guideSlug && (
        <Button asChild size="sm" variant="ghost" className="w-full">
          <Link to={`/blog/${guideSlug}`}>
            {t(
              "اقرأ دليل المنح الكامل في المجلة",
              "Read the full scholarships guide in the journal",
              "Baca panduan lengkap beasiswa di jurnal",
            )}
          </Link>
        </Button>
      )}
    </section>
  );
};

export default ScholarshipMatches;
