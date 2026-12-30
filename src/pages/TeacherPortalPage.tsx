import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Camera, Check, Circle, Loader2, MessageCircle } from "lucide-react";
import { useSEO } from "@/hooks/useSEO";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import KloverIcon, { type KloverIconName } from "@/components/KloverIcon";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import AvailabilityPicker, { browserTimezone } from "@/components/teach/AvailabilityPicker";
import { callTeacherApi, languageLabel, useTr, type PortalApplication, type PortalStep, type PortalTeacher, type Tr } from "@/components/teach/teachCopy";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { useToast } from "@/hooks/use-toast";
import { isOther } from "@/lib/teacherSubjects";
import { countSlots, languageOfLevel, languagesOfLevels, sortLevels, teachableLabel, type Availability } from "@/lib/teacherCourses";

/**
 * A teacher's own page, opened from the private link in their email
 * (/teach-with-us/my/:token). Before acceptance it shows where the application
 * stands; after it, the steps to the first class. No login: the token is the
 * key, checked by the teacher-onboarding function.
 */
const BIO_MIN = 40; // same rule as supabase/functions/_shared/teacherOnboarding.ts

const stepText = (s: PortalStep, tr: Tr): [string, string] => {
  const t: Record<string, [string, string]> = {
    profile_ready: [tr("Add your photo and bio", "إضافة الصورة والنبذة", "Tambahkan foto dan bio"), ""],
    availability_set: [tr("Set your weekly free times", "تحديد الأوقات المتاحة أسبوعيًا", "Atur waktu luang mingguan"), ""],
    contract_signed: [tr("Sign the teaching agreement", "توقيع اتفاقية التدريس", "Tanda tangani perjanjian mengajar"),
      tr("Pay and terms, agreed by both sides.", "الأجر والشروط باتفاق الطرفين.", "Bayaran dan ketentuan, disepakati kedua pihak.")],
    account_created: [tr("Klovers account ready", "تجهيز حساب كلوفرز", "Akun Klovers siap"), ""],
    platform_walkthrough: [tr("Walk through how classes run", "شرح سير الحصص على المنصة", "Penjelasan cara kelas berjalan"),
      tr("Students, schedule and meeting links.", "الطلاب والمواعيد وروابط الحصص.", "Siswa, jadwal, dan tautan kelas.")],
    policies_ack: [tr("Go over the teaching policies", "مراجعة سياسات التدريس", "Tinjau kebijakan mengajar"),
      tr("Attendance, cancelling and contact with students.", "الحضور والإلغاء والتواصل مع الطلاب.", "Kehadiran, pembatalan, dan komunikasi dengan siswa.")],
    curriculum_review: [tr("Read the course materials", "مراجعة مواد المستوى", "Pelajari materi kursus"),
      tr("Tick this once you have gone through them.", "تُحدَّد هذه الخطوة بعد الانتهاء من المراجعة.", "Centang setelah Anda mempelajarinya.")],
    shadow_class: [tr("Watch a live class", "مشاهدة حصة مباشرة", "Tonton kelas langsung"), ""],
    mock_class: [tr("Lead a practice class", "تقديم حصة تجريبية", "Pimpin kelas latihan"), ""],
    approved_to_teach: [tr("Approved to teach", "الموافقة على التدريس", "Disetujui untuk mengajar"), ""],
  };
  return t[s.key] ?? [tr(s.title_en, s.title_ar, s.title_en), ""];
};

/** Centre-crop to a square and shrink, so a phone photo uploads in a second. */
async function squareJpeg(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const size = Math.min(side, 800);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx || !side) throw new Error("image");
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.88).split(",")[1];
  } finally {
    URL.revokeObjectURL(url);
  }
}

const Stages = ({ now, tr }: { now: number; tr: Tr }) => {
  const names = [tr("Applied", "التقديم", "Melamar"), tr("In review", "المراجعة", "Ditinjau"), tr("Getting ready", "الاستعداد", "Persiapan"), tr("Teaching", "التدريس", "Mengajar")];
  return (
    <ol className="grid grid-cols-4 gap-2">
      {names.map((n, i) => (
        <li key={n} aria-current={i === now ? "step" : undefined}>
          <span aria-hidden="true" className={`mb-2 block h-2 rounded-full ${i <= now ? "bg-klovers-yellow ring-1 ring-charcoal/30" : "bg-muted"}`} />
          <span className={`text-xs sm:text-sm ${i === now ? "font-bold text-foreground" : "text-muted-foreground"}`}>{n}</span>
        </li>
      ))}
    </ol>
  );
};

const Panel = ({ id, title, done, tr, children }: { id?: string; title: string; done?: boolean; tr: Tr; children: ReactNode }) => (
  <section id={id} className="scroll-mt-24 rounded-3xl border border-border bg-card p-5 md:p-7">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-xl font-extrabold text-foreground">{title}</h2>
      {done && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-correct px-3 py-1 text-xs font-bold text-correct-foreground">
          <Check className="h-3.5 w-3.5" aria-hidden="true" /> {tr("Done", "تم", "Selesai")}
        </span>
      )}
    </div>
    {children}
  </section>
);

const StepRow = ({ step, tr }: { step: PortalStep; tr: Tr }) => {
  const [title, note] = stepText(step, tr);
  return (
    <li className="flex items-start gap-3 py-2.5">
      {step.done
        ? <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-correct text-correct-foreground"><Check className="h-4 w-4" aria-hidden="true" /></span>
        : <Circle className="mt-0.5 h-6 w-6 shrink-0 text-muted-foreground/60" aria-hidden="true" />}
      <span>
        <span className="block font-semibold text-foreground">{title}<span className="sr-only">, {step.done ? tr("Done", "تم", "Selesai") : tr("Not done yet", "لم يتم بعد", "Belum selesai")}</span></span>
        {note && <span className="block text-sm text-muted-foreground">{note}</span>}
      </span>
    </li>
  );
};

const TeacherPortalPage = () => {
  const { token = "" } = useParams();
  const { tr, isAr, language } = useTr();
  const { toast } = useToast();
  useSEO({ title: tr("My teaching page", "صفحة المعلم", "Halaman pengajar saya"), noindex: true });

  const [view, setView] = useState<PortalTeacher | PortalApplication | null>(null);
  const [problem, setProblem] = useState<"not_found" | "server" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [bio, setBio] = useState("");
  const [slots, setSlots] = useState<Availability>({});
  const [tz, setTz] = useState(browserTimezone());

  const load = useCallback(async () => {
    setProblem(null);
    try {
      const v = await callTeacherApi<PortalTeacher | PortalApplication>({ action: "get", token });
      setView(v);
      if (v.kind === "teacher") {
        setBio(v.teacher.bio ?? "");
        setSlots(v.teacher.availability ?? {});
        setTz(v.teacher.timezone || browserTimezone());
      }
    } catch (e) {
      setProblem((e as Error).message === "not_found" ? "not_found" : "server");
    }
  }, [token]);
  useEffect(() => { void load(); }, [load]);

  const act = async (name: string, body: Record<string, unknown>, okText?: string) => {
    setBusy(name);
    try {
      setView(await callTeacherApi<PortalTeacher>({ ...body, token }));
      if (okText) toast({ title: okText });
    } catch (e) {
      console.error("[teacher page]", name, e);
      toast({ variant: "destructive", title: tr("That was not saved. Please try again.", "لم يتم الحفظ. يُرجى المحاولة مرة أخرى.", "Belum tersimpan. Silakan coba lagi.") });
    } finally {
      setBusy(null);
    }
  };

  const onPhoto = async (file?: File) => {
    if (!file) return;
    setBusy("photo");
    let image: string;
    try { image = await squareJpeg(file); } catch {
      setBusy(null);
      toast({ variant: "destructive", title: tr("This picture could not be opened. Try a JPG or PNG.", "تعذر فتح هذه الصورة. يُرجى تجربة JPG أو PNG.", "Gambar tidak bisa dibuka. Coba JPG atau PNG.") });
      return;
    }
    await act("photo", { action: "photo", image }, tr("Photo saved", "تم حفظ الصورة", "Foto tersimpan"));
  };

  const saved = tr("Saved", "تم الحفظ", "Tersimpan");
  const firstName = (n: string) => n.trim().split(/\s+/)[0];

  let content: ReactNode;
  if (problem) {
    content = (
      <div className="py-12 text-center">
        <h1 className="mb-3 text-2xl font-extrabold text-foreground">
          {problem === "not_found" ? tr("This link does not work", "هذا الرابط لا يعمل", "Tautan ini tidak berfungsi") : tr("The page did not load", "تعذر تحميل الصفحة", "Halaman tidak termuat")}
        </h1>
        <p className="mb-6 text-muted-foreground">
          {problem === "not_found"
            ? tr("Open the newest link in your email, or apply again with the same address and we will resend it.", "يُرجى فتح أحدث رابط في البريد الإلكتروني، أو التقديم مرة أخرى بالبريد نفسه لإعادة إرساله.", "Buka tautan terbaru di email Anda, atau lamar lagi dengan alamat yang sama dan kami kirim ulang.")
            : tr("Check your connection and try again.", "يُرجى التحقق من الاتصال والمحاولة مرة أخرى.", "Periksa koneksi Anda dan coba lagi.")}
        </p>
        {problem === "not_found"
          ? <Button asChild className="h-12 rounded-full px-8"><Link to="/teach-with-us">{tr("Go to the application", "صفحة التقديم", "Ke halaman lamaran")}</Link></Button>
          : <Button className="h-12 rounded-full px-8" onClick={() => void load()}>{tr("Try again", "إعادة المحاولة", "Coba lagi")}</Button>}
      </div>
    );
  } else if (!view) {
    content = <div role="status" className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /><span className="sr-only">{tr("Loading", "جارٍ التحميل", "Memuat")}</span></div>;
  } else if (view.kind === "application") {
    const a = view.application;
    const closed = a.status === "rejected";
    content = (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">{tr("Hello", "مرحبًا", "Halo")} {firstName(a.full_name)}</h1>
        {!closed && <Stages now={1} tr={tr} />}
        <section className="flex flex-col items-start gap-5 rounded-3xl border border-border bg-card p-6 sm:flex-row sm:items-center">
          <KloverIcon name={closed ? "sprout" : "chat-annyeong"} className="h-20 w-20" />
          <div>
            <h2 className="mb-1 text-xl font-extrabold text-foreground">
              {closed ? tr("Not this time", "ليس هذه المرة", "Belum kali ini") : tr("We are reading your application", "الطلب قيد المراجعة", "Kami sedang membaca lamaran Anda")}
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              {closed
                ? tr("Thank you for your time. We cannot offer you a place now, and you are welcome to apply again later.", "شكرًا على الوقت والاهتمام. لا يتوفر مكان حاليًا، والتقديم مرة أخرى لاحقًا مرحب به.", "Terima kasih atas waktu Anda. Saat ini belum ada tempat, dan Anda boleh melamar lagi nanti.")
                : tr("Nothing to do for now. We will email you within one week of your application, and your next steps will open on this page.", "لا يوجد مطلوب الآن. سنرسل بريدًا إلكترونيًا خلال أسبوع من التقديم، وستظهر الخطوات التالية في هذه الصفحة.", "Tidak ada yang perlu dilakukan sekarang. Kami akan mengirim email dalam satu minggu sejak Anda melamar, dan langkah berikutnya muncul di halaman ini.")}
            </p>
          </div>
        </section>
        <Panel title={tr("What you sent", "تفاصيل الطلب", "Yang Anda kirim")} tr={tr}>
          <ul className="flex flex-wrap gap-2">
            {sortLevels(a.course_levels).map((k) => <li key={k} className="rounded-full border border-border bg-background px-3 py-1.5 text-sm text-foreground">{isOther(k) ? languageLabel(k, tr, language) : teachableLabel(k, isAr)}</li>)}
          </ul>
        </Panel>
      </div>
    );
  } else {
    const { teacher: t, steps } = view;
    const doneCount = steps.filter((s) => s.done).length;
    const general = steps.filter((s) => s.scope === "general");
    const find = (key: string) => general.find((s) => s.key === key);
    const profile = find("profile_ready");
    const times = find("availability_set");
    const withUs = general.filter((s) => s.owner === "admin");
    const teaching = t.status === "active";
    const keys = sortLevels(view.courses.map((c) => c.course_level_key));
    const review = steps.find((s) => s.key === "curriculum_review" && !s.done);
    const nextUp: { icon: KloverIconName; title: string; body: string; href?: string; cta?: string } = teaching
      ? { icon: "live-classes", title: tr("You are teaching with us", "التدريس معنا بدأ", "Anda sudah mengajar bersama kami"), body: tr("Keep your photo, bio and free times up to date here.", "يمكن تحديث الصورة والنبذة والأوقات المتاحة من هنا.", "Perbarui foto, bio, dan waktu luang Anda di sini.") }
      : profile && !profile.done
        ? { icon: "game-chat-smile", title: tr("Add your photo and bio", "إضافة الصورة والنبذة", "Tambahkan foto dan bio"), body: tr("Students choose their teacher by picture and name.", "يختار الطلاب المعلم من صورته واسمه.", "Siswa memilih pengajar dari foto dan nama."), href: "#profile", cta: tr("Add them", "إضافة", "Tambahkan") }
        : times && !times.done
          ? { icon: "game-time-dates", title: tr("Set your weekly free times", "تحديد الأوقات المتاحة أسبوعيًا", "Atur waktu luang mingguan"), body: tr("We plan your classes around them.", "نرتب الحصص بناءً عليها.", "Kami menyusun kelas Anda berdasarkan waktu ini."), href: "#times", cta: tr("Set times", "تحديد الأوقات", "Atur waktu") }
          : review
            ? { icon: "books-stack", title: tr("Read the course materials", "مراجعة مواد المستوى", "Pelajari materi kursus"), body: tr("We send them to you. Tick each course once you have read it.", "نرسل المواد، وتُحدَّد كل مادة بعد مراجعتها.", "Kami mengirimkannya. Centang setiap kursus setelah dibaca."), href: "#courses", cta: tr("See my courses", "عرض المستويات", "Lihat kursus saya") }
            : { icon: "calendar-check", title: tr("Your part is done", "اكتملت الخطوات المطلوبة", "Bagian Anda selesai"), body: tr("We will contact you for the steps we do together.", "سنتواصل لإكمال الخطوات المشتركة.", "Kami akan menghubungi Anda untuk langkah bersama.") };

    content = (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">{tr("Hello", "مرحبًا", "Halo")} {firstName(t.full_name)}</h1>
        <Stages now={teaching ? 3 : 2} tr={tr} />
        <section className="flex flex-col items-start gap-5 rounded-3xl border-2 border-charcoal bg-ivory p-6 text-charcoal sm:flex-row sm:items-center">
          <KloverIcon name={nextUp.icon} className="h-20 w-20" />
          <div className="flex-1">
            {!teaching && <p className="text-sm font-medium text-charcoal/75">{tr("Your next step", "الخطوة التالية", "Langkah berikutnya")}</p>}
            <h2 className="text-xl font-extrabold md:text-2xl">{nextUp.title}</h2>
            <p className="mt-1 leading-relaxed text-charcoal/80">{nextUp.body}</p>
          </div>
          {nextUp.href && <Button asChild className="h-12 w-full rounded-full px-7 text-base font-bold sm:w-auto"><a href={nextUp.href}>{nextUp.cta}</a></Button>}
        </section>
        {!teaching && steps.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium text-foreground">{tr("Steps done", "الخطوات المكتملة", "Langkah selesai")}: {doneCount} / {steps.length}</p>
            <div className="h-2.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={doneCount} aria-label={tr("Steps done", "الخطوات المكتملة", "Langkah selesai")}>
              <div className="h-full rounded-full bg-correct" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
            </div>
          </div>
        )}

        <Panel id="profile" title={tr("Your photo and bio", "الصورة والنبذة", "Foto dan bio Anda")} done={profile?.done} tr={tr}>
          <div className="mb-5 flex items-center gap-4">
            {t.photo_url
              ? <img src={t.photo_url} alt={t.full_name} className="h-24 w-24 rounded-full border-2 border-charcoal object-cover" />
              : <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-charcoal/40 bg-muted"><Camera className="h-8 w-8 text-muted-foreground" aria-hidden="true" /></span>}
            <div>
              <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-charcoal bg-card px-5 text-sm font-bold text-foreground focus-within:ring-2 focus-within:ring-charcoal focus-within:ring-offset-2 hover:bg-muted">
                {busy === "photo" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {t.photo_url ? tr("Change photo", "تغيير الصورة", "Ganti foto") : tr("Choose photo", "اختيار صورة", "Pilih foto")}
                <input type="file" accept="image/*" className="sr-only" disabled={!!busy} onChange={(e) => { void onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              <p className="mt-2 text-sm text-muted-foreground">{tr("A clear picture of your face.", "صورة واضحة للوجه.", "Foto wajah yang jelas.")}</p>
            </div>
          </div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-semibold text-foreground">{tr("A few lines for students", "نبذة قصيرة للطلاب", "Beberapa kalimat untuk siswa")}</label>
          <Textarea id="bio" rows={4} maxLength={600} value={bio} onChange={(e) => setBio(e.target.value)} className="rounded-xl border-2 text-base" aria-describedby="bio-help"
            placeholder={tr("What you teach, how long, and how your classes feel.", "ما يتم تدريسه، ومدة الخبرة، وأسلوب الحصة.", "Apa yang Anda ajarkan, sudah berapa lama, dan suasana kelas Anda.")} />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p id="bio-help" className="text-sm text-muted-foreground">
              {bio.trim().length < BIO_MIN ? `${tr("Letters still needed", "عدد الأحرف المتبقية", "Huruf yang masih diperlukan")}: ${BIO_MIN - bio.trim().length}` : `${bio.length} / 600`}
            </p>
            <Button className="h-11 rounded-full px-6 font-bold" disabled={!!busy || bio.trim().length < BIO_MIN || bio.trim() === (t.bio ?? "")} onClick={() => void act("bio", { action: "save", bio }, saved)}>
              {busy === "bio" && <Loader2 className="animate-spin" aria-hidden="true" />}{tr("Save bio", "حفظ النبذة", "Simpan bio")}
            </Button>
          </div>
        </Panel>

        <Panel id="times" title={tr("Your weekly free times", "الأوقات المتاحة أسبوعيًا", "Waktu luang mingguan Anda")} done={times?.done} tr={tr}>
          <AvailabilityPicker value={slots} onChange={setSlots} timezone={tz} onTimezone={setTz} />
          <Button className="mt-4 h-11 w-full rounded-full px-6 font-bold sm:w-auto" disabled={!!busy || countSlots(slots) === 0} onClick={() => void act("times", { action: "save", availability: slots, timezone: tz }, saved)}>
            {busy === "times" && <Loader2 className="animate-spin" aria-hidden="true" />}{tr("Save times", "حفظ الأوقات", "Simpan waktu")}
          </Button>
        </Panel>

        {keys.length > 0 && (
          <Panel id="courses" title={tr("Your courses", "المستويات", "Kursus Anda")} tr={tr}>
            {languagesOfLevels(keys).map((lang) => (
              <div key={lang} className="mb-5 last:mb-0">
                <h3 className="mb-2 text-base font-bold text-foreground">{languageLabel(lang, tr, language)}</h3>
                <div className="space-y-2">
                  {keys.filter((k) => languageOfLevel(k) === lang).map((k) => {
                    const rows = steps.filter((s) => s.course === k);
                    const n = rows.filter((s) => s.done).length;
                    return (
                      <details key={k} className="group rounded-2xl border border-border bg-background" open={keys.length === 1}>
                        <summary className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-2xl px-4 py-2 font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal">
                          <span>{teachableLabel(k, isAr).split(" · ").slice(1).join(" · ") || tr("All levels", "كل المستويات", "Semua level")}</span>
                          <span className="text-sm font-medium text-muted-foreground">{n} / {rows.length}</span>
                        </summary>
                        <ul className="border-t border-border px-4 py-1">
                          {rows.map((s) => s.owner === "teacher" ? (
                            <li key={s.key} className="py-2.5">
                              <label className="flex cursor-pointer items-start gap-3">
                                <input type="checkbox" checked={s.done} disabled={!!busy} className="mt-0.5 h-6 w-6 shrink-0 accent-charcoal"
                                  onChange={(e) => void act("review", { action: "review", course: k, done: e.target.checked })} />
                                <span>
                                  <span className="block font-semibold text-foreground">{stepText(s, tr)[0]}</span>
                                  <span className="block text-sm text-muted-foreground">{stepText(s, tr)[1]}</span>
                                </span>
                              </label>
                            </li>
                          ) : <StepRow key={s.key} step={s} tr={tr} />)}
                        </ul>
                      </details>
                    );
                  })}
                </div>
              </div>
            ))}
          </Panel>
        )}

        {withUs.length > 0 && (
          <Panel title={tr("Steps we do together", "الخطوات المشتركة", "Langkah yang kita lakukan bersama")} done={withUs.every((s) => s.done)} tr={tr}>
            <ul>{withUs.map((s) => <StepRow key={s.key} step={s} tr={tr} />)}</ul>
          </Panel>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="container mx-auto max-w-3xl px-4 pb-20 pt-24">
        {content}
        {(view || problem) && (
          <p className="mt-8 text-center">
            <a href={WHATSAPP_BASE} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-foreground underline underline-offset-4">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              {tr("Questions? Message us on WhatsApp", "للاستفسار، يمكن مراسلتنا عبر واتساب", "Ada pertanyaan? Kirim pesan lewat WhatsApp")}
            </a>
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default TeacherPortalPage;
