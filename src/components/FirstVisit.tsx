import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";
import { supabase } from "@/integrations/supabase/client";
import { COURSE_LANGUAGES } from "@/lib/courses";
import { logEngagementEvent } from "@/lib/leadTracking";
import { homeFor, type LearningLanguage } from "@/lib/learning";
import { SCHOOLS } from "@/lib/schools";
import { withTimeout } from "@/lib/withTimeout";

type Intent = "trial" | "join" | "explore" | "undecided";

/** Keeps the answer on the account. A failed save never holds her here; she is asked again next time. */
async function save(data: { learning_language?: LearningLanguage; course_intent?: Intent }) {
  try {
    const { error } = await withTimeout(supabase.auth.updateUser({ data }), 6000, "course answer");
    if (error) throw error;
  } catch (e) {
    console.error("[FirstVisit] answer not saved:", e);
  }
}

const track = (label: string) => void logEngagementEvent({ source_type: "homepage", cta_label: label }).catch(() => {});

/**
 * First sign-in (Re, 24 Dec 2026): which course are you interested in, then how
 * do you want to start. Someone who chose her language on the sign-up form only
 * gets the second question.
 */
const FirstVisit = ({ learning, onDone }: { learning: LearningLanguage | null; onDone: () => void }) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const tr = (en: string, ar: string, id: string) => (isAr ? ar : isId ? id : de(en));
  const navigate = useNavigate();
  const [course, setCourse] = useState<LearningLanguage | null>(learning);
  const [busy, setBusy] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  // Each step starts at its question, for the eye and for a screen reader.
  useEffect(() => {
    window.scrollTo(0, 0);
    heading.current?.focus();
  }, [course]);

  const school = SCHOOLS.find((s) => s.key === course);
  const nameOf = (s: (typeof SCHOOLS)[number]) => (isAr ? s.ar.lang : isId ? s.id.lang : de(s.en.lang));
  const noteOf = (s: (typeof SCHOOLS)[number]) => (isAr ? s.ar.note : isId ? s.id.note : de(s.en.note));

  const pick = (key: LearningLanguage) => {
    track(`first_visit_course_${key}`);
    setCourse(key);
  };

  const start = async (intent: Intent) => {
    if (busy) return;
    setBusy(true);
    track(`first_visit_${intent}${course ? `_${course}` : ""}`);
    await save({ ...(course ? { learning_language: course } : {}), course_intent: intent });
    if (intent === "trial" && school) navigate(school.trial);
    else if (intent === "join" && course) navigate(COURSE_LANGUAGES.find((c) => c.key === course)!.enrol);
    else if (course && homeFor(course) !== "/dashboard") navigate(homeFor(course), { replace: true });
    else onDone();
  };

  const card =
    "w-full rounded-2xl border border-foreground/15 bg-card text-start transition hover:border-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60";

  const choices: { intent: Intent; title: string; note: string }[] = [
    {
      intent: "trial",
      title: tr("Take a free trial class", "أحضر حصة تجريبية مجانية", "Ikut kelas uji coba gratis"),
      note: tr("30 minutes, live with the teacher.", "ثلاثون دقيقة مباشرة مع المعلمة.", "30 menit, langsung dengan guru."),
    },
    {
      intent: "join",
      title: tr("Join the course now", "أنضم إلى الدورة الآن", "Gabung kursus sekarang"),
      note: tr("Choose private or group classes and see the prices.", "اختيار حصص خاصة أو جماعية والاطلاع على الأسعار.", "Pilih kelas privat atau grup dan lihat harganya."),
    },
    {
      intent: "explore",
      title: tr("Look around first", "أتصفّح أولًا", "Lihat-lihat dulu"),
      note: tr("You can book a class any time.", "يمكن حجز حصة في أي وقت.", "Kamu bisa memesan kelas kapan saja."),
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="mx-auto max-w-3xl px-4 pb-20 pt-28">
        <p className="text-center text-sm font-semibold text-muted-foreground">
          {tr("Welcome to Klovers", "أهلًا بك في كلوفرز", "Selamat datang di Klovers")}
        </p>
        <h1 ref={heading} tabIndex={-1} className="mt-2 text-balance text-center font-display text-3xl font-extrabold leading-tight text-foreground outline-none md:text-4xl">
          {school
            ? tr("How do you want to start?", "كيف تريد أن تبدأ؟", "Bagaimana kamu ingin memulai?")
            : tr("Which course are you interested in?", "أي دورة تهمك؟", "Kursus mana yang kamu minati?")}
        </h1>

        {!school ? (
          <>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {SCHOOLS.map((s) => (
                <li key={s.key}>
                  <button type="button" onClick={() => pick(s.key)} className={`${card} flex h-full items-stretch overflow-hidden`}>
                    <img src={s.photo} alt="" width={800} height={500} style={{ objectPosition: s.focus }} className="w-28 shrink-0 object-cover" />
                    <span className="flex min-h-24 flex-col justify-center p-4">
                      <span className="font-display text-xl font-extrabold text-foreground">{nameOf(s)}</span>
                      <span className="mt-1 text-sm leading-relaxed text-muted-foreground">{noteOf(s)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-6 text-center">
              <button type="button" disabled={busy} onClick={() => void start("undecided")} className="min-h-11 px-4 text-sm font-semibold text-foreground underline underline-offset-4">
                {tr("I'm not sure yet", "لم أقرر بعد", "Aku belum yakin")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 text-center text-muted-foreground">
              {tr("Your course:", "الدورة:", "Kursusmu:")} <strong className="text-foreground">{nameOf(school)}</strong>
              {" · "}
              <button type="button" disabled={busy} onClick={() => setCourse(null)} className="min-h-11 font-semibold text-foreground underline underline-offset-4">
                {tr("Change", "تغيير", "Ganti")}
              </button>
            </p>
            <ul className="mx-auto mt-6 grid max-w-xl gap-3">
              {choices.map((c) => (
                <li key={c.intent}>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void start(c.intent)}
                    className={`${card} flex items-center justify-between gap-4 p-5 ${c.intent === "trial" ? "!border-charcoal !bg-klovers-yellow text-charcoal" : "text-foreground"}`}
                  >
                    <span>
                      <span className="block font-display text-lg font-extrabold">{c.title}</span>
                      <span className={`mt-1 block text-sm ${c.intent === "trial" ? "text-charcoal" : "text-muted-foreground"}`}>{c.note}</span>
                    </span>
                    <ArrowRight className="h-5 w-5 shrink-0 rtl:-scale-x-100" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </div>
  );
};

export default FirstVisit;
