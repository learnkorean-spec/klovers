import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { de } from "@/i18n/deRuntime";
import { logEngagementEvent } from "@/lib/leadTracking";
import koreanPhoto from "@/assets/languages/korean.webp";
import englishPhoto from "@/assets/languages/english.webp";
import arabicPhoto from "@/assets/languages/arabic.webp";
import hungarianPhoto from "@/assets/languages/hungarian.webp";

/*
 * 18 Nov 2026 (Re, StartIT incubation review): the page used to read as one
 * Korean teacher's site, with the three sibling schools hidden in the "More"
 * menu. This band, straight under the hero, says what Klovers is: one
 * teaching platform that already runs four language schools, and the proof.
 *
 * 19 Nov 2026 (Re, later the same day): after an earlier pass limited group
 * classes to Korean, Re confirmed that all four languages (Korean, Arabic,
 * English, Hungarian) offer private AND group classes. The cards and the
 * /learn-arabic, /learn-english and /learn-hungarian copy (including the
 * prerendered meta in scripts/) now say so. The placement test, the books and
 * the games are still Korean-only; do not claim them for the other three
 * until they really exist.
 *
 * 24 Dec 2026 (Re: "improve this section to choose your course language"):
 * now a chooser. The question is the heading, every card has a photo, what the
 * course covers, its free trial and its course page. An Arabic reader sees
 * Arabic last, since that course is for non-native speakers.
 *
 * Canon: homepage slot 2 ("live-class-trust", no characters), so the photos
 * are places and learners, never Adam, Lina or Cluby.
 *
 * Every number is real and checked against the live database on 18 Nov 2026:
 * textbook_lessons = 314, lesson_vocabulary = 4,329, profiles with a real
 * country = 24 on 24 Dec 2026 (sign-ups, not only students in class). 200+ is the students Reham
 * has taught herself (same figure as the hero/teacher section). Re-check
 * before raising any of them; never round up past what the data says.
 */

type Copy = { lang: string; note: string };
type School = {
  key: "korean" | "english" | "arabic" | "hungarian";
  photo: string;
  /** Part of the photo to keep in the narrow phone crop. */
  focus: string;
  script: string;
  scriptLang: string;
  brand: string;
  en: Copy;
  ar: Copy;
  id: Copy;
  href: string;
  trial: string;
};

const SCHOOLS: School[] = [
  {
    key: "korean",
    photo: koreanPhoto,
    focus: "34% 50%",
    script: "한국어",
    scriptLang: "ko",
    brand: "Klovers",
    en: { lang: "Korean", note: "From the Hangul alphabet to Level 6" },
    ar: { lang: "الكورية", note: "من حروف الهانغول إلى المستوى السادس" },
    id: { lang: "Korea", note: "Dari huruf Hangul hingga Level 6" },
    href: "/courses",
    trial: "/free-trial",
  },
  {
    key: "english",
    photo: englishPhoto,
    focus: "72% 50%",
    script: "English",
    scriptLang: "en",
    brand: "Voca",
    en: { lang: "English", note: "Grammar and speaking, starting from A1" },
    ar: { lang: "الإنجليزية", note: "قواعد ومحادثة، بداية من مستوى A1" },
    id: { lang: "Inggris", note: "Tata bahasa dan percakapan, mulai dari A1" },
    href: "/learn-english",
    trial: "/learn-english#trial",
  },
  {
    key: "arabic",
    photo: arabicPhoto,
    focus: "38% 50%",
    script: "العربية",
    scriptLang: "ar",
    brand: "maktub",
    en: { lang: "Arabic", note: "Fusha or Egyptian, for non-native speakers" },
    ar: { lang: "العربية", note: "الفصحى أو المصرية، لغير الناطقين بها" },
    id: { lang: "Arab", note: "Fusha atau dialek Mesir, untuk penutur bukan asli" },
    href: "/learn-arabic",
    trial: "/learn-arabic#trial-booking",
  },
  {
    key: "hungarian",
    photo: hungarianPhoto,
    focus: "50% 50%",
    script: "Magyar",
    scriptLang: "hu",
    brand: "Buda",
    en: { lang: "Hungarian", note: "From zero, starting with your first word" },
    ar: { lang: "المجرية", note: "من الصفر، بداية من الكلمة الأولى" },
    id: { lang: "Hungaria", note: "Dari nol, mulai dari kata pertama" },
    href: "/learn-hungarian",
    trial: "/learn-hungarian#trial",
  },
];

const STATS = [
  { value: "200+", valueAr: "+٢٠٠", en: "students taught live", ar: "طالب درسوا مباشرة", id: "siswa yang diajar secara langsung" },
  { value: "314", valueAr: "٣١٤", en: "textbook lessons written in-house", ar: "درسًا في كتبنا الخاصة", id: "pelajaran buku teks ditulis sendiri" },
  { value: "4,300+", valueAr: "+٤٣٠٠", en: "vocabulary items across our lessons", ar: "كلمة في دروسنا", id: "kosakata di seluruh pelajaran kami" },
  { value: "20+", valueAr: "+٢٠", en: "countries with Klovers members", ar: "دولة سجّل منها أعضاؤنا", id: "negara asal anggota yang mendaftar" },
];

const track = (label: string) => {
  try { void logEngagementEvent({ source_type: "homepage", cta_label: label }); } catch { /* never block the click */ }
};

const PlatformLanguages = () => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const tr = (en: string, ar: string, id: string) => (isAr ? ar : isId ? id : de(en));
  const schools = isAr ? [...SCHOOLS].sort((a, b) => Number(a.key === "arabic") - Number(b.key === "arabic")) : SCHOOLS;

  return (
    <section aria-labelledby="platform-title" className="bg-background px-4 pt-16 pb-16 md:pt-24">
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id="platform-title" className="font-display text-balance text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl">
            {tr("Which language do you want to learn?", "أي لغة تريد أن تتعلم؟", "Bahasa apa yang ingin kamu pelajari?")}
          </h2>
          <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground md:text-lg">
            {tr(
              "Learn live with a real teacher, one to one or in a small group that starts once enough students join. Your first class is free.",
              "تعلّم مباشرة مع معلمة حقيقية، في حصص خاصة أو في مجموعة صغيرة تبدأ عند اكتمال العدد. الحصة الأولى مجانية.",
              "Belajar langsung dengan guru sungguhan, privat atau dalam grup kecil yang dimulai setelah pesertanya cukup. Kelas pertamamu gratis.",
            )}
          </p>
        </div>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-4">
          {schools.map((s) => {
            const copy = isAr ? s.ar : isId ? s.id : { lang: de(s.en.lang), note: de(s.en.note) };
            return (
              // The course link covers the whole card (after:inset-0); the trial
              // link sits above it, so there is no link inside a link.
              <li
                key={s.key}
                className="group relative grid grid-cols-[6.75rem_1fr] overflow-hidden rounded-2xl border border-foreground/15 bg-card transition hover:border-foreground focus-within:border-foreground sm:flex sm:flex-col"
              >
                <div className="relative overflow-hidden bg-charcoal sm:aspect-[16/10]">
                  <img
                    src={s.photo}
                    alt=""
                    width={800}
                    height={500}
                    style={{ objectPosition: s.focus }}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 motion-safe:group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" aria-hidden="true" />
                  <p className="absolute inset-x-0 bottom-0 p-2.5 font-display text-xl font-extrabold leading-tight text-white sm:p-4 sm:text-4xl" aria-hidden="true">
                    <span lang={s.scriptLang} dir="auto" className="inline-block">{s.script}</span>
                  </p>
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-extrabold text-foreground">
                      <Link
                        to={s.href}
                        onClick={() => track(`language_course_${s.key}`)}
                        className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:-outline-offset-4 focus-visible:after:outline-ring"
                      >
                        {copy.lang}
                      </Link>
                    </h3>
                    <span className="text-xs font-semibold text-muted-foreground" dir="ltr">{s.brand}</span>
                  </div>
                  <p className="mt-1 flex-1 text-pretty text-sm leading-relaxed text-muted-foreground">{copy.note}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 sm:mt-4 sm:flex-col sm:items-stretch">
                    <Link
                      to={s.trial}
                      onClick={() => track(`language_trial_${s.key}`)}
                      aria-label={`${tr("Free trial", "تجربة مجانية", "Coba gratis")}: ${copy.lang}`}
                      className="relative z-10 inline-flex min-h-11 items-center justify-center rounded-full bg-klovers-yellow px-4 text-sm font-bold text-charcoal ring-1 ring-charcoal transition hover:bg-charcoal hover:text-klovers-yellow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {tr("Free trial", "تجربة مجانية", "Coba gratis")}
                    </Link>
                    <span className="inline-flex items-center justify-center gap-1 text-sm font-bold text-foreground group-hover:underline" aria-hidden="true">
                      <span className="sm:hidden">{tr("Details", "التفاصيل", "Detail")}</span>
                      <span className="hidden sm:inline">{tr("See the course", "تفاصيل الدورة", "Lihat kursus")}</span>
                      <ArrowRight className="h-4 w-4 rtl:-scale-x-100" />
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {/* 18 Nov 2026 (Re): the language-journey line (canon languageJourney),
            moved under the choice so it introduces the numbers. */}
        <p className="mt-14 text-center font-display text-xl font-extrabold text-charcoal md:text-2xl">
          <span className="bg-klovers-yellow px-2 box-decoration-clone">
            {tr("Korea first. Then the world.", "كوريا أولًا. ثم العالم.", "Korea dulu. Lalu dunia.")}
          </span>
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-charcoal/10 bg-charcoal/10 lg:grid-cols-4">
          {STATS.map((st) => (
            <div key={st.en} className="bg-background px-5 py-6 text-center">
              <dt className="sr-only">{isAr ? st.ar : isId ? st.id : de(st.en)}</dt>
              <dd className="font-display text-3xl font-extrabold text-foreground md:text-4xl">{isAr ? st.valueAr : st.value}</dd>
              <dd className="mt-1 text-sm text-muted-foreground">{isAr ? st.ar : isId ? st.id : de(st.en)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};

export default PlatformLanguages;
