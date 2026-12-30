import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Loader2, MessageCircle, Plus, Send, X } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StoryMoment from "@/components/StoryMoment";
import KloverIcon from "@/components/KloverIcon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import AvailabilityPicker, { browserTimezone } from "@/components/teach/AvailabilityPicker";
import ChoiceButton from "@/components/teach/ChoiceButton";
import SubjectField from "@/components/teach/SubjectField";
import TeacherPath from "@/components/teach/TeacherPath";
import { callTeacherApi, languageLabel, useTr } from "@/components/teach/teachCopy";
import { COURSE_LANGUAGES } from "@/lib/courses";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { trackAndOpenWhatsApp } from "@/lib/leadTracking";
import { isOther, subjectKey } from "@/lib/teacherSubjects";
import { languageOfLevel, levelsOfLanguage, teachableLabel, type Availability, type ExperienceKey } from "@/lib/teacherCourses";

/**
 * Public "Teach with Klovers" application, one short step at a time and for
 * every language sold on the site (23 Dec 2026; the first version was a single
 * Korean-only form). Saved by the teacher-onboarding function, which emails
 * the applicant a private link (TeacherPortalPage) to follow the request.
 *
 * A failed send never clears the form or claims success, and always leaves a
 * WhatsApp button carrying what was typed. The answers are kept in this
 * browser until they are sent, so a closed tab loses nothing.
 */
const DRAFT_KEY = "klovers-teach-draft";
const STEPS = 4;

interface Draft {
  languages: string[]; levels: string[]; experience: ExperienceKey | ""; classTypes: string[]; teachesIn: string[];
  certificate: string; timezone: string; availability: Availability;
  full_name: string; email: string; phone: string; intro_link: string; message: string;
}
const EMPTY: Draft = {
  languages: [], levels: [], experience: "", classTypes: [], teachesIn: [], certificate: "", timezone: "", availability: {},
  full_name: "", email: "", phone: "", intro_link: "", message: "",
};

/** Adds a typed subject. It has no levels, so its key stands for both the subject and what is taught. */
const withSubject = (d: Draft, key: string): Draft =>
  d.languages.includes(key) ? d : { ...d, languages: [...d.languages, key], levels: isOther(key) ? [...d.levels, key] : d.levels };

const loadDraft = (picked: string | null, subject: string | null, language: string): Draft => {
  let d: Draft = { ...EMPTY, timezone: browserTimezone() };
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) d = { ...d, ...JSON.parse(raw) };
  } catch { /* no saved draft */ }
  if (picked && COURSE_LANGUAGES.some((c) => c.key === picked) && !d.languages.includes(picked)) d = { ...d, languages: [...d.languages, picked] };
  const other = subject ? subjectKey(subject, language) : null;
  return other ? withSubject(d, other) : d;
};
const flip = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const FieldError = ({ id, children }: { id: string; children?: string }) =>
  children ? <p id={id} role="alert" className="mt-2 text-sm font-medium text-destructive">{children}</p> : null;

const TeachWithUsPage = () => {
  const { tr, isAr, language } = useTr();
  const [params] = useSearchParams();
  useSEO({
    title: tr("Teach With Klovers", "التدريس مع كلوفرز", "Mengajar Bersama Klovers"),
    description: tr(
      "Teach a language or another subject online with Klovers. Apply in about 3 minutes.",
      "تدريس لغة أو أي مجال آخر أونلاين مع كلوفرز. التقديم في نحو 3 دقائق.",
      "Ajar bahasa atau bidang lain secara online bersama Klovers. Lamar dalam sekitar 3 menit.",
    ),
    canonical: "https://kloversegy.com/teach-with-us",
  });

  const [d, setD] = useState<Draft>(() => loadDraft(params.get("language"), params.get("subject"), language));
  const [typed, setTyped] = useState("");
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Hidden field: people never see it, bots fill it.
  const [website, setWebsite] = useState("");
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [result, setResult] = useState<{ token?: string; already?: boolean; emailed?: boolean } | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const set = (patch: Partial<Draft>) => { setD((p) => ({ ...p, ...patch })); setErrors({}); };

  useEffect(() => {
    if (result) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch { /* private mode: nothing to keep */ }
  }, [d, result]);

  useEffect(() => {
    if (window.location.hash === "#apply") document.getElementById("apply")?.scrollIntoView();
  }, []);

  // After a step change, start the reader at the new step's heading.
  useEffect(() => {
    if (!moved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    document.getElementById("apply")?.scrollIntoView({ block: "start" });
  }, [step, result]);

  const problems = (n: number): Record<string, string> => {
    const e: Record<string, string> = {};
    if (n === 1) {
      const without = d.languages.find((l) => !d.levels.some((k) => languageOfLevel(k) === l));
      if (!d.languages.length) e.languages = tr("Pick a language, or add your subject.", "يُرجى اختيار لغة أو إضافة مجال.", "Pilih bahasa, atau tambahkan bidang Anda.");
      else if (without) e.languages = `${tr("Pick at least one level for", "يُرجى اختيار مستوى واحد على الأقل في", "Pilih minimal satu level untuk")} ${languageLabel(without, tr)}.`;
    }
    if (n === 2 && !d.experience) e.experience = tr("Pick the one closest to you.", "يُرجى اختيار الأقرب.", "Pilih yang paling sesuai.");
    if (n === 4) {
      if (d.full_name.trim().length < 2) e.full_name = tr("Add your full name.", "يُرجى كتابة الاسم الكامل.", "Isi nama lengkap Anda.");
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(d.email.trim())) e.email = tr("Add an email like name@example.com.", "يُرجى كتابة بريد إلكتروني مثل name@example.com.", "Isi email seperti name@example.com.");
    }
    return e;
  };

  const goTo = (n: number) => { moved.current = true; setErrors({}); setStep(n); };
  const addTyped = () => {
    const key = subjectKey(typed, language);
    if (!key) return false;
    set(withSubject(d, key));
    setTyped("");
    return true;
  };
  const next = () => {
    // Something typed but not added yet: add it and show it, rather than lose it.
    if (step === 1 && typed.trim() && addTyped()) return;
    const e = problems(step);
    setErrors(e);
    if (!Object.keys(e).length) goTo(step + 1);
  };

  const summary = () => [
    tr("Teaching application", "طلب تدريس", "Lamaran mengajar"),
    `${d.full_name} | ${d.email}${d.phone ? ` | ${d.phone}` : ""}`,
    d.levels.map((k) => teachableLabel(k, isAr)).join(", "),
    d.message, d.intro_link,
  ].filter(Boolean).join("\n");

  const submit = async () => {
    if (sending) return;
    for (const n of [1, 2, 4]) {
      const e = problems(n);
      if (Object.keys(e).length) { if (n !== step) goTo(n); setErrors(e); return; }
    }
    setSending(true);
    setFailed(false);
    try {
      const res = await callTeacherApi<{ token?: string; already?: boolean; emailed?: boolean }>({
        action: "submit", website, full_name: d.full_name, email: d.email, phone: d.phone, languages: d.languages,
        course_levels: d.levels, years_experience: d.experience, class_types: d.classTypes, teaches_in: d.teachesIn,
        certificate: d.certificate, intro_link: d.intro_link, timezone: d.timezone, availability: d.availability,
        message: d.message, ui_language: language,
      });
      try { localStorage.removeItem(DRAFT_KEY); } catch { /* nothing saved */ }
      moved.current = true;
      setResult(res);
    } catch (err) {
      console.error("[teach-with-us] send failed:", err);
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  const headings = [
    tr("What do you teach?", "ما اللغة أو المجال؟", "Apa yang Anda ajarkan?"),
    tr("Your experience", "الخبرة في التدريس", "Pengalaman Anda"),
    tr("When can you teach?", "ما الأوقات المتاحة للتدريس؟", "Kapan Anda bisa mengajar?"),
    tr("How do we reach you?", "بيانات التواصل", "Bagaimana kami menghubungi Anda?"),
  ];
  const inputCls = "h-12 rounded-xl border-2 text-base";
  const labelCls = "mb-1.5 block text-sm font-semibold text-foreground";
  const optional = <span className="font-normal text-muted-foreground"> ({tr("optional", "اختياري", "opsional")})</span>;

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main-content" className="pt-16">
        <section className="bg-background py-12 md:py-20">
          <div className="container mx-auto grid max-w-6xl gap-10 px-4 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <h1 className="mb-4 text-4xl font-extrabold leading-tight text-foreground md:text-5xl">
                {tr("Teach with Klovers", "التدريس مع كلوفرز", "Mengajar bersama Klovers")}
              </h1>
              <p className="mb-4 max-w-prose text-lg leading-relaxed text-muted-foreground">
                {tr(
                  "Today we teach Korean, English, Arabic and Hungarian live online. Teach another language or subject? Apply too.",
                  "نقدم اليوم حصصًا مباشرة أونلاين في الكورية والإنجليزية والعربية والمجرية. والتقديم مفتوح أيضًا لأي لغة أو مجال آخر.",
                  "Saat ini kami mengajar bahasa Korea, Inggris, Arab, dan Hungaria secara online. Mengajar bahasa atau bidang lain? Silakan melamar juga.",
                )}
              </p>
              <p className="mb-8 max-w-prose font-semibold leading-relaxed text-foreground">
                {tr(
                  "Apply in about 3 minutes. You get our answer by email within one week.",
                  "التقديم في نحو 3 دقائق، ويصل ردنا عبر البريد الإلكتروني خلال أسبوع.",
                  "Lamar dalam sekitar 3 menit. Jawaban kami sampai lewat email dalam satu minggu.",
                )}
              </p>
              <div className="hidden lg:block"><TeacherPath /></div>
            </div>

            <div id="apply" className="scroll-mt-20 rounded-3xl border border-border bg-card p-5 shadow-sm md:p-8">
              {result ? (
                <div className="py-6 text-center">
                  <KloverIcon name="calendar-check" className="mx-auto mb-5 h-24 w-24" />
                  <h2 ref={headingRef} tabIndex={-1} className="mb-3 text-2xl font-extrabold text-foreground outline-none md:text-3xl">
                    {result.already
                      ? tr("We already have your application", "الطلب مسجل لدينا بالفعل", "Lamaran Anda sudah kami terima sebelumnya")
                      : tr("We have your application", "تم استلام الطلب", "Lamaran Anda sudah kami terima")}
                  </h2>
                  <p className="mx-auto mb-7 max-w-md leading-relaxed text-muted-foreground">
                    {result.already
                      ? tr("There is an open application from this email. Your private link is in your inbox, so check spam too.",
                          "يوجد طلب مفتوح بهذا البريد. الرابط الخاص موجود في البريد الإلكتروني، ويُنصح بمراجعة الرسائل غير المرغوبة أيضًا.",
                          "Ada lamaran terbuka dari email ini. Tautan pribadi Anda ada di kotak masuk, cek juga folder spam.")
                      : result.emailed
                        ? tr("We read every application ourselves and reply by email within one week. We also emailed you a private link to follow it.",
                            "نقرأ كل طلب بأنفسنا ونرد عبر البريد الإلكتروني خلال أسبوع. أرسلنا أيضًا رابطًا خاصًا لمتابعة الطلب.",
                            "Kami membaca setiap lamaran sendiri dan membalas lewat email dalam satu minggu. Tautan pribadi untuk memantaunya juga sudah kami kirim.")
                        : tr("We read every application ourselves and reply by email within one week. Save the page below to follow it.",
                            "نقرأ كل طلب بأنفسنا ونرد عبر البريد الإلكتروني خلال أسبوع. يُنصح بحفظ الصفحة التالية لمتابعة الطلب.",
                            "Kami membaca setiap lamaran sendiri dan membalas lewat email dalam satu minggu. Simpan halaman di bawah untuk memantaunya.")}
                  </p>
                  {result.token && (
                    <Button asChild size="lg" className="h-12 rounded-full px-8 text-base font-bold">
                      <Link to={`/teach-with-us/my/${result.token}`}>
                        {tr("Follow my application", "متابعة الطلب", "Pantau lamaran saya")}
                        <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    </Button>
                  )}
                </div>
              ) : (
                <form
                  noValidate
                  onSubmit={(e) => { e.preventDefault(); if (step < STEPS) next(); else void submit(); }}
                >
                  <div className="mb-6">
                    <p className="mb-2 text-sm font-medium text-muted-foreground">
                      {tr("Step", "الخطوة", "Langkah")} {step} {tr("of", "من", "dari")} {STEPS}
                    </p>
                    <div className="flex gap-1.5" aria-hidden="true">
                      {headings.map((h, i) => (
                        <span key={h} className={`h-2 flex-1 rounded-full ${i < step ? "bg-klovers-yellow ring-1 ring-charcoal/30" : "bg-muted"}`} />
                      ))}
                    </div>
                  </div>
                  <h2 ref={headingRef} tabIndex={-1} className="mb-6 text-2xl font-extrabold text-foreground outline-none md:text-3xl">{headings[step - 1]}</h2>

                  <div className="absolute h-px w-px overflow-hidden" aria-hidden="true" style={{ clip: "rect(0,0,0,0)" }}>
                    <label htmlFor="teach-website">Website</label>
                    <input id="teach-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                  </div>

                  {step === 1 && (
                    <div className="space-y-6">
                      <div role="group" aria-label={headings[0]} className="grid grid-cols-2 gap-2.5">
                        {COURSE_LANGUAGES.map((c) => (
                          <ChoiceButton
                            key={c.key} selected={d.languages.includes(c.key)} className="min-h-14 text-base"
                            onClick={() => set({
                              languages: flip(d.languages, c.key),
                              levels: d.languages.includes(c.key) ? d.levels.filter((k) => languageOfLevel(k) !== c.key) : d.levels,
                            })}
                          >
                            {languageLabel(c.key, tr)}
                          </ChoiceButton>
                        ))}
                      </div>
                      <div>
                        <SubjectField
                          value={typed} onChange={setTyped} onSubmit={addTyped}
                          label={tr("Another language or subject", "لغة أخرى أو مجال آخر", "Bahasa atau bidang lain")}
                          button={
                            <Button type="button" variant="outline" className="h-12 rounded-xl border-2 px-4 text-base font-bold" disabled={typed.trim().length < 2} onClick={addTyped}>
                              <Plus aria-hidden="true" /> {tr("Add", "إضافة", "Tambah")}
                            </Button>
                          }
                        />
                        {d.languages.some(isOther) && (
                          <>
                            <ul className="mt-3 flex flex-wrap gap-2">
                              {d.languages.filter(isOther).map((k) => (
                                <li key={k} className="flex min-h-11 items-center gap-1 rounded-xl border-2 border-charcoal bg-klovers-yellow ps-4 text-sm font-semibold text-charcoal">
                                  {languageLabel(k, tr, language)}
                                  <button type="button" className="flex h-11 w-11 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal"
                                    aria-label={`${tr("Remove", "إزالة", "Hapus")} ${languageLabel(k, tr, language)}`}
                                    onClick={() => set({ languages: d.languages.filter((x) => x !== k), levels: d.levels.filter((x) => x !== k) })}>
                                    <X className="h-4 w-4" aria-hidden="true" />
                                  </button>
                                </li>
                              ))}
                            </ul>
                            <p className="mt-2 text-sm text-muted-foreground">
                              {tr("This would be a new course at Klovers.", "سيكون هذا مجالًا جديدًا في كلوفرز.", "Ini akan menjadi kursus baru di Klovers.")}
                            </p>
                          </>
                        )}
                      </div>
                      {COURSE_LANGUAGES.filter((c) => d.languages.includes(c.key)).map((c) => {
                        const levels = levelsOfLanguage(c.key);
                        const all = levels.every((l) => d.levels.includes(l.key));
                        const others = d.levels.filter((k) => languageOfLevel(k) !== c.key);
                        return (
                          <div key={c.key}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                              <p id={`lv-${c.key}`} className="text-sm font-semibold text-foreground">
                                {languageLabel(c.key, tr)}: {tr("levels you can teach", "المستويات الممكن تدريسها", "level yang bisa Anda ajar")}
                              </p>
                              {levels.length > 1 && (
                                <button type="button" className="min-h-11 shrink-0 text-sm font-semibold text-foreground underline underline-offset-4"
                                  onClick={() => set({ levels: all ? others : [...others, ...levels.map((l) => l.key)] })}>
                                  {all ? tr("Clear", "مسح", "Hapus") : tr("All levels", "كل المستويات", "Semua level")}
                                </button>
                              )}
                            </div>
                            <div role="group" aria-labelledby={`lv-${c.key}`} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                              {levels.map((l) => (
                                <ChoiceButton key={l.key} selected={d.levels.includes(l.key)} onClick={() => set({ levels: flip(d.levels, l.key) })}>
                                  {isAr ? l.ar : tr(l.en, l.ar, l.en)}
                                </ChoiceButton>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                      <FieldError id="err-languages">{errors.languages}</FieldError>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-7">
                      <div>
                        <div role="radiogroup" aria-label={headings[1]} className="space-y-2.5">
                          {([
                            ["starting", tr("I am new to teaching", "بداية جديدة في التدريس", "Saya baru mulai mengajar"),
                              tr("You will watch a live class, then lead a practice class with us.", "مشاهدة حصة مباشرة، ثم تقديم حصة تجريبية معنا.", "Anda menonton kelas langsung, lalu memimpin kelas latihan bersama kami.")],
                            ["one_to_three", tr("I have taught for 1 to 3 years", "خبرة من سنة إلى 3 سنوات", "Saya sudah mengajar 1 sampai 3 tahun"),
                              tr("You will go straight to a practice class with us.", "الانتقال مباشرة إلى حصة تجريبية معنا.", "Anda langsung ke kelas latihan bersama kami.")],
                            ["over_three", tr("I have taught for more than 3 years", "خبرة أكثر من 3 سنوات", "Saya sudah mengajar lebih dari 3 tahun"),
                              tr("You will go straight to a practice class with us.", "الانتقال مباشرة إلى حصة تجريبية معنا.", "Anda langsung ke kelas latihan bersama kami.")],
                          ] as [ExperienceKey, string, string][]).map(([key, title, body]) => (
                            <ChoiceButton key={key} multi={false} selected={d.experience === key} onClick={() => set({ experience: key })} className="w-full py-4">
                              <span>
                                <span className="block text-base">{title}</span>
                                <span className={`mt-0.5 block text-sm font-normal ${d.experience === key ? "text-charcoal" : "text-muted-foreground"}`}>{body}</span>
                              </span>
                            </ChoiceButton>
                          ))}
                        </div>
                        <FieldError id="err-exp">{errors.experience}</FieldError>
                      </div>
                      <div>
                        <p id="ct" className={labelCls}>{tr("Classes you like to teach", "نوع الحصص المفضل", "Kelas yang ingin Anda ajar")}{optional}</p>
                        <div role="group" aria-labelledby="ct" className="grid grid-cols-2 gap-2.5">
                          <ChoiceButton selected={d.classTypes.includes("group")} onClick={() => set({ classTypes: flip(d.classTypes, "group") })}>{tr("Group", "جماعية", "Grup")}</ChoiceButton>
                          <ChoiceButton selected={d.classTypes.includes("private")} onClick={() => set({ classTypes: flip(d.classTypes, "private") })}>{tr("Private", "فردية", "Privat")}</ChoiceButton>
                        </div>
                      </div>
                      <div>
                        <p id="ti" className={labelCls}>{tr("Languages you can explain in", "لغات الشرح", "Bahasa pengantar Anda")}{optional}</p>
                        <div role="group" aria-labelledby="ti" className="grid grid-cols-2 gap-2.5">
                          {([["arabic", tr("Arabic", "العربية", "Arab")], ["english", tr("English", "الإنجليزية", "Inggris")],
                            ["bahasa", tr("Bahasa", "الإندونيسية", "Indonesia")], ["german", tr("German", "الألمانية", "Jerman")]] as const).map(([k, label]) => (
                            <ChoiceButton key={k} selected={d.teachesIn.includes(k)} onClick={() => set({ teachesIn: flip(d.teachesIn, k) })}>{label}</ChoiceButton>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label htmlFor="teach-cert" className={labelCls}>{tr("Certificates or degrees", "الشهادات والمؤهلات", "Sertifikat atau gelar")}{optional}</label>
                        <Input id="teach-cert" maxLength={200} className={inputCls} value={d.certificate} onChange={(e) => set({ certificate: e.target.value })}
                          placeholder={tr("For example TOPIK 6, CELTA", "مثل TOPIK 6 أو CELTA", "Misalnya TOPIK 6, CELTA")} />
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {tr("A rough idea is enough, and you can change it later.", "يكفي تحديد تقريبي، ويمكن تعديله لاحقًا.", "Perkiraan saja cukup, dan bisa diubah nanti.")}
                      </p>
                      <AvailabilityPicker value={d.availability} onChange={(availability) => set({ availability })} timezone={d.timezone} onTimezone={(timezone) => set({ timezone })} />
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-5">
                      <div>
                        <label htmlFor="teach-name" className={labelCls}>{tr("Full name", "الاسم الكامل", "Nama lengkap")}</label>
                        <Input id="teach-name" autoComplete="name" maxLength={120} className={inputCls} value={d.full_name} onChange={(e) => set({ full_name: e.target.value })}
                          aria-invalid={!!errors.full_name} aria-describedby={errors.full_name ? "err-name" : undefined} />
                        <FieldError id="err-name">{errors.full_name}</FieldError>
                      </div>
                      <div>
                        <label htmlFor="teach-email" className={labelCls}>{tr("Email", "البريد الإلكتروني", "Email")}</label>
                        <Input id="teach-email" type="email" dir="ltr" autoComplete="email" maxLength={254} className={`${inputCls} ${isAr ? "text-right" : ""}`} value={d.email} onChange={(e) => set({ email: e.target.value })}
                          aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} />
                        <FieldError id="err-email">{errors.email}</FieldError>
                      </div>
                      <div>
                        <label htmlFor="teach-phone" className={labelCls}>{tr("WhatsApp number", "رقم واتساب", "Nomor WhatsApp")}{optional}</label>
                        <Input id="teach-phone" type="tel" dir="ltr" autoComplete="tel" maxLength={30} className={`${inputCls} ${isAr ? "text-right" : ""}`} value={d.phone} onChange={(e) => set({ phone: e.target.value })} />
                      </div>
                      <div>
                        <label htmlFor="teach-link" className={labelCls}>{tr("Video or profile link", "رابط فيديو أو صفحة تعريفية", "Tautan video atau profil")}{optional}</label>
                        <Input id="teach-link" type="url" inputMode="url" dir="ltr" maxLength={300} className={`${inputCls} ${isAr ? "text-right" : ""}`} value={d.intro_link} onChange={(e) => set({ intro_link: e.target.value })} />
                      </div>
                      <div>
                        <label htmlFor="teach-message" className={labelCls}>{tr("Anything you want us to know", "أي إضافة أخرى", "Hal lain yang perlu kami tahu")}{optional}</label>
                        <Textarea id="teach-message" rows={4} maxLength={1000} className="rounded-xl border-2 text-base" value={d.message} onChange={(e) => set({ message: e.target.value })} />
                      </div>
                    </div>
                  )}

                  {failed && (
                    <div role="alert" className="mt-6 space-y-3 rounded-2xl border-2 border-destructive/40 bg-destructive/5 p-4">
                      <p className="text-sm text-foreground">
                        {tr("Sending did not work. Your answers are still here. Try again, or send them on WhatsApp.",
                          "تعذر الإرسال، والإجابات ما زالت محفوظة. يمكن المحاولة مرة أخرى أو الإرسال عبر واتساب.",
                          "Pengiriman gagal. Jawaban Anda masih ada di sini. Coba lagi, atau kirim lewat WhatsApp.")}
                      </p>
                      <Button type="button" variant="outline" className="h-11"
                        onClick={() => trackAndOpenWhatsApp(`${WHATSAPP_BASE}?text=${encodeURIComponent(summary())}`, { cta_label: "teach_with_us_fallback" })}>
                        <MessageCircle aria-hidden="true" /> {tr("Send on WhatsApp", "الإرسال عبر واتساب", "Kirim lewat WhatsApp")}
                      </Button>
                    </div>
                  )}

                  <div className="mt-8 flex items-center gap-3">
                    {step > 1 && (
                      <Button type="button" variant="outline" className="h-12 rounded-full px-5 text-base" onClick={() => goTo(step - 1)}>
                        <ArrowLeft className="rtl:rotate-180" aria-hidden="true" /> {tr("Back", "السابق", "Kembali")}
                      </Button>
                    )}
                    <Button type="submit" disabled={sending} className="h-12 flex-1 rounded-full text-base font-bold">
                      {step < STEPS ? (
                        <>{tr("Continue", "التالي", "Lanjut")} <ArrowRight className="rtl:rotate-180" aria-hidden="true" /></>
                      ) : sending ? (
                        <><Loader2 className="animate-spin" aria-hidden="true" /> {tr("Sending…", "جارٍ الإرسال…", "Mengirim…")}</>
                      ) : (
                        <><Send className="rtl:-scale-x-100" aria-hidden="true" /> {tr("Send application", "إرسال الطلب", "Kirim lamaran")}</>
                      )}
                    </Button>
                  </div>
                </form>
              )}
            </div>
            <div className="rounded-3xl border border-border bg-card p-6 lg:hidden"><TeacherPath /></div>
          </div>
        </section>
        {/* Story (canon guard: real teachers are never replaced by story
            characters; Adam and Lina appear here as learners). */}
        <StoryMoment
          image="/assets/cluby/online-class.webp"
          width={1058}
          height={960}
          alt={tr("Adam and Lina in a live online Korean class", "آدم ولينا في حصة كورية مباشرة أونلاين", "Adam dan Lina dalam kelas bahasa Korea langsung secara online")}
          eyebrow={tr("The Klovers story", "حكاية كلوفرز", "Kisah Klovers")}
          title={tr("Behind every story, a real teacher", "خلف كل حكاية، معلّم حقيقي", "Di balik setiap kisah, ada pengajar sungguhan")}
          body={tr(
            "Adam, Lina and Cluby are the Klovers story, but the person who teaches is always a real teacher in a live class. Join us and be that teacher.",
            "آدم ولينا وكلوبي هم حكاية كلوفرز، لكن من يعلّم هو معلّم حقيقي في حصة مباشرة. انضم إلينا وكن أنت هذا المعلّم.",
            "Adam, Lina dan Cluby adalah kisah Klovers, tetapi yang mengajar selalu pengajar sungguhan dalam kelas langsung. Bergabunglah dan jadilah pengajar itu.",
          )}
        />
      </main>
      <Footer />
    </div>
  );
};

export default TeachWithUsPage;
