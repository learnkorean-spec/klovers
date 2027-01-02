import { de, deT } from "@/i18n/deRuntime";
import { useLanguage } from "@/contexts/LanguageContext";
import { ArrowRight } from "lucide-react";
import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
// 18 Nov 2026 (Re: "remove from original picture, do not create new"): a plain
// crop of her real photo (reham-teacher.jpg) that leaves out the iced-coffee
// glass and straw. No AI, no retouching: every pixel is the original's.
import rehamPhoto from "@/assets/reham-teacher-crop.jpg";
import { logLeadEvent } from "@/lib/leadTracking";
import { STUDENTS_TAUGHT, TEACHING_YEARS, TEACHING_YEARS_COUNT, toArabicDigits } from "@/lib/trustFigures";

/**
 * The teacher.
 *
 * 23 Sep 2026: rewritten to verified facts only, and without TOPIK (off the
 * homepage by decision). What it said before, and why each line went:
 *
 *  - "TOPIK Certified" badge, "TOPIK / Certified Instructors" stat, and
 *    "a TOPIK-certified Korean instructor" in the bio - homepage decision.
 *  - "teaches entirely in Arabic" - classes run in English or Arabic now.
 *  - "Students reach A2 in an average of 3 months" - no data behind it.
 *  - "a hand-picked team of certified instructors" and "every teacher is
 *    assessed..." - no team is listed anywhere; the heading was "Meet Our
 *    Teaching Team" over one teacher. It is "Meet Your Teacher" now.
 *  - "5.0 / 5 Avg. Student Rating" - the Google figure is 5.0 from 7 reviews;
 *    as a teacher stat without its source it overstated. It is not repeated.
 *  - the journey strip promised "Confident B1" at month 6. The levels ladder
 *    (constants/levels) puts Level 1 at 24 classes over about 6 months, so the
 *    strip now names Klovers levels, not CEFR bands.
 *
 * What stays is what Re has stated: 13 years teaching, 200+ students she has
 * taught herself, a Korean language and literature degree from the Faculty of
 * Al-Alsun, classes in English or Arabic, small groups (capacity is internal,
 * never stated - Re, 15 Sep 2026).
 *
 * Copy lives here rather than in translations.ts for the same reason as
 * HowItWorks: that file cannot be edited safely with the tooling available.
 * The two figures come from @/lib/trustFigures, like every other page's.
 */

const HIGHLIGHTS = [
  { icon: "student-girl-heart" as KloverIconName, value: STUDENTS_TAUGHT, en: "Students taught", ar: "طالب تعلّموا معها", id: "Siswa yang diajar" },
  { icon: "books-stack" as KloverIconName, value: TEACHING_YEARS, en: "Years teaching Korean", ar: "عامًا في تدريس الكورية", id: "Tahun mengajar bahasa Korea" },
  { icon: "chat-annyeong" as KloverIconName, value: "EN", valueAr: "عربي · إنجليزي", valueId: "EN", en: "1:1 lessons in English", ar: "حصص بالعربية أو الإنجليزية", id: "Les 1:1 dalam bahasa Inggris" },
];

const MeetTeacher = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";

  return (
    <section className="py-20 md:py-28 bg-background overflow-hidden">
      <div className="container mx-auto px-4">

        {/* Section header */}
        <div className="text-center mb-16">
          <span className="inline-block bg-klovers-yellow text-charcoal text-xs font-bold tracking-[0.2em] uppercase px-5 py-2 rounded-full mb-5 border border-charcoal/10 shadow-sm">
            {isAr ? "المعلمة" : isId ? "Gurumu" : de("Your teacher")}
          </span>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold text-foreground tracking-tight">
            {isAr ? "التعرّف على المعلمة" : isId ? "Kenalan dengan Gurumu" : de("Meet Your Teacher")}
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">

          {/* Photo column */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative">
              {/* A radial-gradient, not `blur-3xl` on a filled disc. A 64px
                  blur over this layer makes the compositor rasterise a blur
                  pass on every repaint, for a glow that is pure decoration.
                  Painting the falloff directly costs one gradient - the same
                  technique as PlacementTestCTA.tsx and LearningRoadmap.tsx. */}
              <div
                aria-hidden="true"
                className="absolute -inset-6 rounded-3xl"
                style={{ backgroundImage: "radial-gradient(circle, hsl(var(--klovers-yellow) / 0.50), transparent 70%)" }}
              />
              {/* -end-4, not -right-4. The frame trails the photo, and the
                  photo column is positioned with the logical `lg:justify-end`;
                  a physical -right-4 pinned the frame to the right in RTL too,
                  landing it on the wrong side of the photo. */}
              <div className="absolute -bottom-4 -end-4 w-full h-full rounded-3xl border-2 border-klovers-yellow" />
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white ring-1 ring-charcoal/10 w-64 sm:w-72 md:w-80 lg:w-96">
                <img
                  src={rehamPhoto}
                  alt={isAr ? "ريهام الشرقاوي، معلمة اللغة الكورية" : isId ? "Reham Elshrkawy, guru bahasa Korea" : de("Reham Elshrkawy, Korean teacher")}
                  loading="lazy"
                  decoding="async"
                  className="w-full aspect-[4/5] object-cover object-top"
                />
                {/* Name overlay. Yellow type is correct HERE: it sits on a
                    near-black scrim, not on a light ground. */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-6 py-5">
                  <div className="flex items-center gap-2 mb-1">
                    <KloverIcon name="diploma-scroll" className="h-6 w-6" />
                    <span className="text-klovers-yellow text-xs font-bold tracking-wider uppercase">
                      {isAr ? "خريجة الألسن، قسم اللغة الكورية" : isId ? "Lulusan Al-Alsun, Bahasa Korea" : de("Al-Alsun Korean graduate")}
                    </span>
                  </div>
                  <p className="text-white font-bold text-lg leading-tight">{isAr ? "ريهام الشرقاوي" : de("Reham Elshrkawy")}</p>
                  <p className="text-white/85 text-sm font-semibold mt-0.5">{isAr ? "مؤسسة كلوفرز ومعلمة الكورية" : isId ? "Pendiri & guru bahasa Korea" : de("Founder & Korean teacher")}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Text column */}
          <div className="flex flex-col gap-8">

            <div className="space-y-4 text-muted-foreground text-base md:text-lg leading-relaxed">
              {/* Both branches derive from @/lib/trustFigures now. The English
                  one used to type "13 years" and "200 students" literally -
                  that is exactly how one language drifts from the other. */}
              <p className="text-foreground font-medium">
                {isAr
                  ? `تدرّس ريهام اللغة الكورية منذ ${toArabicDigits(TEACHING_YEARS_COUNT)} عامًا، وتعلّم معها أكثر من ${toArabicDigits(STUDENTS_TAUGHT.replace("+", ""))} طالب. تخرّجت في كلية الألسن، قسم اللغة الكورية وآدابها.`
                  : isId
                  ? `Reham telah mengajar bahasa Korea selama ${TEACHING_YEARS_COUNT} tahun dan telah mengajar lebih dari ${STUDENTS_TAUGHT.replace("+", "")} siswa secara langsung. Ia belajar bahasa dan sastra Korea di Fakultas Al-Alsun.`
                  : deT`Reham has taught Korean for ${TEACHING_YEARS_COUNT} years and has taught more than ${STUDENTS_TAUGHT.replace("+", "")} students herself. She studied Korean language and literature at the Faculty of Al-Alsun.`}
              </p>
              <p>
                {isAr
                  ? "الحصة معها حديث حقيقي من الدقيقة الأولى: الشرح بالعربية أو الإنجليزية، وتصحيح النطق أثناء الكلام، وفي المجموعة الصغيرة يأخذ كل طالب دوره."
                  : isId
                  ? "Kelasnya dibangun di sekitar berbicara sejak menit pertama: ia menjelaskan setiap poin dengan sederhana, membetulkan pelafalanmu saat kamu berbicara, dan dalam kelompok kecil setiap siswa mendapat gilirannya."
                  : de("Her classes are built around speaking from the first minute: she explains every point simply, corrects your pronunciation while you talk, and in a small group everyone gets their turn.")}
              </p>
              <p>
                {isAr
                  ? "بعد كل حصة تتضح الخطوة التالية، من الهانغول حتى المستوى السادس."
                  : isId
                  ? "Setelah setiap kelas kamu tahu langkah berikutnya, dari Hangul sampai Level 6."
                  : de("After every class you know what comes next: from Hangul all the way to Level 6.")}
              </p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 pt-2">
              {HIGHLIGHTS.map(({ icon, value, valueAr, valueId, en, ar, id }: { icon: KloverIconName; value: string; valueAr?: string; valueId?: string; en: string; ar: string; id: string }) => (
                <div
                  key={en}
                  className="group flex flex-col items-center text-center bg-card hover:bg-klovers-yellow/40 border border-border hover:border-klovers-yellow rounded-2xl p-3 sm:p-5 transition-all duration-300"
                >
                  <div className="w-12 h-12 rounded-xl bg-ivory flex items-center justify-center mb-3 border border-klovers-yellow">
                    <KloverIcon name={icon} className="h-10 w-10" />
                  </div>
                  <span className="text-foreground font-extrabold text-base sm:text-xl leading-tight" dir={isAr && valueAr ? "rtl" : "ltr"}>{isAr ? (valueAr ?? toArabicDigits(value)) : isId ? (valueId ?? value) : value}</span>
                  <span className="text-muted-foreground text-xs md:text-sm mt-1 leading-snug">{isAr ? ar : isId ? id : de(en)}</span>
                </div>
              ))}
            </div>

            {/* Typical path — in Klovers levels, see the note above */}
            <div className="bg-muted/50 rounded-2xl p-4 border border-border">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                {isAr ? "مسار طالب مبتدئ" : isId ? "Perjalanan bulan-bulan pertama" : de("A beginner's first months")}
              </p>
              <div className="flex gap-0 items-stretch">
                {(isAr ? [
                  { m: "الشهر الأول", desc: "الهانغول وأول جمل" },
                  { m: "الشهور ٢–٥", desc: "دروس المستوى الأول وتدريب على التحدّث" },
                  { m: "الشهر السادس", desc: "إتمام المستوى الأول" },
                ] : isId ? [
                  { m: "Bulan 1", desc: "Hangul + frasa pertama" },
                  { m: "Bulan 2–5", desc: "Pelajaran Level 1 dan latihan bicara" },
                  { m: "Bulan 6", desc: "Level 1 selesai" },
                ] : [
                  { m: "Month 1", desc: "Hangul + first phrases" },
                  { m: "Months 2–5", desc: "Level 1 lessons and speaking practice" },
                  { m: "Month 6", desc: "Level 1 complete" },
                ]).map(({ m, desc }, i, arr) => (
                  <div key={m} className="flex-1 flex flex-col items-center gap-1 text-center relative">
                    <div className="flex items-center w-full">
                      <div className={`h-px flex-1 bg-border ${i === 0 ? "opacity-0" : ""}`} />
                      <div className="w-3 h-3 rounded-full bg-primary border-2 border-background shrink-0" />
                      <div className={`h-px flex-1 bg-border ${i === arr.length - 1 ? "opacity-0" : ""}`} />
                    </div>
                    <p className="text-[11px] font-bold text-foreground/75">{de(m)}</p>
                    <p className="text-[11px] text-muted-foreground leading-tight">{de(desc)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <Button
                size="lg"
                asChild
                className="gap-2 text-base font-bold h-12 px-8 rounded-full"
                onClick={() => { try { logLeadEvent({ source_type: "free_trial", cta_label: "meet_teacher_cta", metadata: { language } }); } catch {} }}
              >
                <Link to="/free-trial">
                  {isAr ? "حجز حصة مجانية" : isId ? "Pesan Kelas Gratis" : de("Book a Free Class")}
                  <ArrowRight className="h-5 w-5 rtl:rotate-180" />
                </Link>
              </Button>
            </div>

            {/* Her personal 1:1 lessons (Hungarian, English, Arabic — 19 Oct
                2026). A quiet text line, not another button, so it never
                competes with the Korean group-class CTA above it — these are
                a separate, lighter offering for a different need. */}
            <p className="text-sm text-muted-foreground -mt-4">
              {isAr ? "تدرّس ريهام أيضًا دروسًا فردية في " : isId ? "Reham juga mengajar les 1:1 dalam bahasa " : de("Reham also teaches 1:1 lessons in ")}
              <Link to="/learn-hungarian" className="font-medium text-foreground underline underline-offset-2 hover:text-primary">
                {isAr ? "المجرية" : isId ? "Hungaria" : de("Hungarian")}
              </Link>
              {isAr ? "، و" : isId ? ", " : ", "}
              <Link to="/learn-english" className="font-medium text-foreground underline underline-offset-2 hover:text-primary">
                {isAr ? "الإنجليزية" : isId ? "Inggris" : de("English")}
              </Link>
              {isAr ? "، و" : isId ? ", dan " : de(" and ")}
              <Link to="/learn-arabic" className="font-medium text-foreground underline underline-offset-2 hover:text-primary">
                {isAr ? "العربية" : isId ? "Arab" : de("Arabic")}
              </Link>
              .
            </p>
          </div>

        </div>
      </div>
    </section>
  );
};

export default MeetTeacher;
