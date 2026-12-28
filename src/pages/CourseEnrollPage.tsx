import { de, deT } from "@/i18n/deRuntime";
import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import PayLaterCard from "@/components/PayLaterCard";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useSEO } from "@/hooks/useSEO";
import HungarianGroupPicker, { type GroupCourse } from "@/components/HungarianGroupPicker";
import PrivateClassCalendar from "@/components/PrivateClassCalendar";
import CourseTeacherChooser from "@/components/CourseTeacherChooser";
import { normalizeCountry, tierCountries, DURATION_CLASSES, type ClassType, type Duration, type TierKey } from "@/lib/stripePrices";
import { ARABIC_TRACKS, levelsFor, notifyLevelUrl, type ArabicTrack } from "@/lib/courseLevels";
import { COUNTRY_AR, priceCountryFromTimezone } from "@/lib/priceCountry";
import { ipCountry } from "@/hooks/useVisitorCountry";
import { localPriceText } from "@/lib/localPrice";
import { durationsFor, packageLabel, packagePrice, type PackagePrice } from "@/lib/coursePackages";

/**
 * Enrol page with packages for Hungarian (Buda), English (Voca) and Arabic
 * (maktub), the same three steps as the Korean /enroll-now (Re, 21 Dec 2026):
 *   1. Package: group or private, length, price for the student's country.
 *   2. Time: a group seat (2 days per level, 3 to start, max 8) or private
 *      times from Re's free calendar hours.
 *   3. Payment: group seats are asked to pay by the bot once the group has
 *      3 students; private times are confirmed by Re, who sends payment then.
 * The package travels with the booking (the seat's price label, or the
 * private request's note), so the bot and Re see what was chosen.
 */

const COURSES: Record<GroupCourse, { en: string; ar: string; page: string; color: string }> = {
  hungarian: { en: "Hungarian", ar: "المجرية", page: "learn-hungarian", color: "#0C3B5E" },
  english: { en: "English", ar: "الإنجليزية", page: "learn-english", color: "#650000" },
  arabic: { en: "Arabic", ar: "العربية", page: "learn-arabic", color: "#1FB800" },
};

const TIERS: TierKey[] = ["local", "regional", "global"];
const COUNTRIES = TIERS.flatMap((t) => tierCountries[t]).sort((a, b) => a.localeCompare(b));

/**
 * What was chosen before "Create an account to book", kept for a day in this
 * browser. Without it a new student came back from sign up to an empty page
 * and had to pick the package and the times again (24 Dec 2026).
 */
interface EnrollDraft {
  at: number; months: Duration; country: string; track: ArabicTrack; level: string; picks: string[]; timezone: string;
}
const draftKey = (course: string) => `klovers_enroll_draft_${course}`;
const readDraft = (course: string | undefined): EnrollDraft | null => {
  try {
    const d = JSON.parse(localStorage.getItem(draftKey(course ?? "")) ?? "null") as EnrollDraft | null;
    return d && Date.now() - d.at < 24 * 60 * 60_000 && [1, 3, 6].includes(d.months) && COUNTRIES.includes(d.country)
      && Array.isArray(d.picks) ? d : null;
  } catch { return null; }
};

const CourseEnrollPage = () => {
  const { course: raw } = useParams();
  const [draft] = useState(() => readDraft(raw));
  // ?level=level_2&track=egyptian from the level pages and the level test.
  const [asked] = useState(() => {
    const q = new URLSearchParams(window.location.search);
    if (raw !== "english" && raw !== "arabic") return null;
    const track: ArabicTrack = q.get("track") === "egyptian" ? "egyptian" : "fusha";
    const level = levelsFor(raw, track).find((l) => l.key === q.get("level"));
    return level ? { track, level: level.key as string, open: level.open } : null;
  });
  const { language } = useLanguage();
  const isAr = language === "ar";
  const tr = (en: string, ar: string) => (isAr ? ar : de(en));
  const course = (raw && raw in COURSES ? raw : null) as GroupCourse | null;
  const meta = course ? COURSES[course] : null;

  useSEO({
    title: meta ? (isAr ? `سجّل في دورة ${meta.ar}: اختر باقتك` : deT`Enrol in ${meta.en}: choose your package`) : "Enrol",
    description: meta
      ? (isAr
        ? `اختر باقة ${meta.ar} (جماعي أو خاص)، ثم موعدك، ثم الدفع. نفس خطوات التسجيل في كل دورات Klovers.`
        : deT`Choose a ${meta.en} package (group or private), then your time, then payment. The same steps as every Klovers course.`)
      : "",
  });

  const [classType, setClassType] = useState<ClassType>(asked ? (asked.open ? "group" : "private") : draft ? "private" : "group");
  const [months, setMonths] = useState<Duration>(draft?.months ?? 1);
  const [country, setCountry] = useState(() => {
    if (draft) return draft.country;
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* none */ }
    const c = normalizeCountry("", tz) || priceCountryFromTimezone(tz) || "";
    return COUNTRIES.includes(c) ? c : "";
  });
  // A time zone that names no priced country: preselect from the IP address.
  useEffect(() => {
    if (country) return;
    let live = true;
    void ipCountry().then((c) => { if (live && COUNTRIES.includes(c)) setCountry((now) => now || c); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);
  const [step, setStep] = useState<1 | 2>(draft && !asked ? 2 : 1);
  // Level and Arabic track (22 Dec 2026). Hungarian has Level 1 only for now.
  const [track, setTrack] = useState<ArabicTrack>(asked?.track ?? draft?.track ?? "fusha");
  const [level, setLevel] = useState(asked?.level ?? draft?.level ?? "level_1");

  // Private times picked here, and whether she is signed in to book them.
  const navigate = useNavigate();
  const [picked, setPicked] = useState<{ picks: string[]; timezone: string }>({ picks: [], timezone: "" });
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [payFailed, setPayFailed] = useState(false);
  useEffect(() => {
    let live = true;
    void supabase.auth.getSession().then(({ data }) => { if (live) setSignedIn(!!data?.session); });
    return () => { live = false; };
  }, []);

  const price = useMemo(
    () => (course && country ? packagePrice(course, classType, months, country) : null),
    [course, classType, months, country],
  );

  // Korean has its own enrol page; an unknown course goes there too, not to the
  // homepage, so the visitor can still pick a language.
  if (!course || !meta) return <Navigate to={isAr ? "/ar/enroll-now" : "/enroll-now"} replace />;
  const label = price ? packageLabel(price, months) : null;
  const booking = () => ({
    action: "course_private", course, duration: months, country,
    picks: picked.picks, timezone: picked.timezone, lang: isAr ? "ar" : "en",
    level, track: course === "arabic" ? track : undefined,
  });
  const saveDraft = () => {
    try {
      localStorage.setItem(draftKey(course), JSON.stringify({ at: Date.now(), months, country, track, level, ...picked } satisfies EnrollDraft));
    } catch { /* storage blocked: the page still works, the choice is made again */ }
  };
  const forgetDraft = () => { try { localStorage.removeItem(draftKey(course)); } catch { /* storage blocked */ } };
  const payNow = async () => {
    setPayFailed(false);
    const { data, error } = await supabase.functions.invoke("pay-later", { body: { ...booking(), pay_now: true } });
    if (error || !data?.enrollment_id) setPayFailed(true);
    else { forgetDraft(); navigate(`/pay/${data.enrollment_id}`); }
  };
  const classesText = (n: number) => tr(deT`${n} classes`, `${n} ${n <= 10 ? "حصص" : "حصة"}`);
  const monthsText = (d: number) => (d === 1 ? tr("1 month", "شهر واحد") : tr(deT`${d} months`, `${d} أشهر`));
  const money = (p: PackagePrice) =>
    p.currency === "EGP" ? `${p.amount.toLocaleString("en-US")} ${tr("EGP", "جنيه")}` : `$${p.amount}`;
  // Their own currency first; the USD amount really charged stays next to it.
  const local = (p: PackagePrice) => localPriceText(p, country, isAr);
  const chargedText = (p: PackagePrice) => tr(deT`Charged as $${p.amount}`, `الدفع: $${p.amount}`);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main id="main-content" className="flex-1 container mx-auto px-4 py-12 max-w-3xl">
        <Link to={`${isAr ? "/ar" : ""}/${meta.page}`} className="text-sm text-foreground/60 hover:text-foreground">
          {tr(deT`← Back to ${meta.en}`, `→ العودة إلى ${meta.ar}`)}
        </Link>
        <h1 className="mt-4 text-3xl font-bold text-foreground">
          {tr(deT`Enrol in ${meta.en}`, `سجّل في دورة ${meta.ar}`)}
        </h1>
        <ol className="mt-4 flex gap-4 text-sm">
          {[tr("Package", "الباقة"), tr("Time", "الموعد"), tr("Payment", "الدفع")].map((s, i) => (
            <li key={s} className={`flex items-center gap-2 ${step >= i + 1 ? "text-foreground font-semibold" : "text-foreground/50"}`}>
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border" style={step >= i + 1 ? { backgroundColor: meta.color, color: "#fff", borderColor: meta.color } : undefined}>{i + 1}</span>
              {s}
            </li>
          ))}
        </ol>

        {step === 1 && (
          <Card className="mt-8">
            <CardContent className="p-6 space-y-6">
              <CourseTeacherChooser course={course} />

              <div>
                <Label className="mb-2 block">{tr("Class type", "نوع الحصص")}</Label>
                <div className="grid grid-cols-2 gap-2">
                  {(["group", "private"] as ClassType[]).map((t) => (
                    <button key={t} type="button" onClick={() => {
                      setClassType(t);
                      if (t === "group" && course !== "hungarian" && !levelsFor(course, track).find((l) => l.key === level)?.open) setLevel("level_1");
                    }}
                      className="rounded-xl border px-4 py-3 text-start"
                      style={classType === t ? { borderColor: meta.color, backgroundColor: `${meta.color}1a` } : undefined}>
                      <div className="font-semibold">{t === "group" ? tr("Group", "جماعي") : tr("Private (1:1)", "خاص (فردي)")}</div>
                      <div className="text-xs text-foreground/60">
                        {t === "group"
                          ? tr("2 days to choose from, 3 to 8 students", "يومان للاختيار، من 3 إلى 8 طلاب")
                          : tr("Any time from the teacher's free hours", "أي وقت من الأوقات المتاحة للمعلمة")}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Private students choose too (24 Dec 2026): their level and track never reached the teacher. */}
              {course !== "hungarian" && (
                <div>
                  {course === "arabic" && (
                    <>
                      <Label className="mb-2 block">{tr("Track", "المسار")}</Label>
                      <div className="mb-4 grid grid-cols-2 gap-2">
                        {ARABIC_TRACKS.map((t) => (
                          <button key={t.key} type="button" onClick={() => { setTrack(t.key); setLevel("level_1"); }}
                            className="rounded-xl border px-4 py-3 text-start"
                            style={track === t.key ? { borderColor: meta.color, backgroundColor: `${meta.color}1a` } : undefined}>
                            <div className="font-semibold">{tr(t.name.en, t.name.ar)}</div>
                            <div className="text-xs text-foreground/60">{tr(t.about.en, t.about.ar)}</div>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  <Label className="mb-2 block">{tr("Your level", "مستواك")}</Label>
                  <div className="space-y-2">
                    {levelsFor(course, track).map((l) => (
                      // Only a group waits for a level to open; a private class can be any level.
                      l.open || classType === "private" ? (
                        <button key={l.key} type="button" onClick={() => setLevel(l.key)}
                          className="w-full rounded-xl border px-4 py-3 text-start"
                          style={level === l.key ? { borderColor: meta.color, backgroundColor: `${meta.color}1a` } : undefined}>
                          <div className="font-semibold">{tr(l.name.en, l.name.ar)} <span className="text-xs font-normal text-foreground/60">CEFR {l.cefr}</span></div>
                          <div className="text-xs text-foreground/60">{tr("By the end: ", "في النهاية: ")}{tr(l.canDo.en, l.canDo.ar)}</div>
                        </button>
                      ) : (
                        <div key={l.key} className="flex items-center justify-between gap-2 rounded-xl border border-dashed px-4 py-3 text-foreground/60">
                          <div>
                            <div className="font-semibold">{tr(l.name.en, l.name.ar)} <span className="text-xs font-normal">CEFR {l.cefr}</span></div>
                            <div className="text-xs">{tr("Opens when students ask for it", "يُفتح عندما يطلبه الطلاب")}</div>
                          </div>
                          <a href={notifyLevelUrl(meta.en, l.name.en)} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold underline" style={{ color: meta.color }}>
                            {tr("Tell me when it opens", "أخبرني عند فتحه")}
                          </a>
                        </div>
                      )
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-foreground/60">
                    {tr("Not sure? Pick Level 1 or take the free trial first, and we place you in the right level.",
                      "لست متأكدًا؟ اختر المستوى 1 أو احضر الحصة التجريبية المجانية أولًا، وسنضعك في المستوى المناسب.")}
                  </p>
                </div>
              )}

              <div>
                <Label htmlFor="ce-country" className="mb-2 block">{tr("Your country (sets the price)", "بلدك (يحدد السعر)")}</Label>
                <select id="ce-country" value={country} onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2">
                  <option value="">{tr("Choose your country", "اختر بلدك")}</option>
                  {COUNTRIES.map((c) => <option key={c} value={c}>{isAr ? COUNTRY_AR[c] ?? c : c}</option>)}
                </select>
                {!country && (
                  <p className="mt-2 text-xs text-foreground/70">
                    {tr("Choose your country to see the price and continue.", "اختر بلدك لعرض السعر والمتابعة.")}
                  </p>
                )}
                <a
                  href={`https://wa.me/201010003084?text=${encodeURIComponent(isAr ? `مرحبًا، بلدي غير موجود في القائمة وأريد التسجيل في دورة ${meta.ar}.` : `Hi, my country is not in the list and I want to enrol in ${meta.en}.`)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center text-xs underline underline-offset-4 text-foreground/70"
                >
                  {tr("My country is not listed", "بلدي غير موجود في القائمة")}
                </a>
              </div>

              <div>
                <Label className="mb-2 block">{tr("Package", "الباقة")}</Label>
                <div className="grid sm:grid-cols-3 gap-2">
                  {durationsFor(course).map((d) => {
                    const p = country ? packagePrice(course, classType, d, country) : null;
                    return (
                      <button key={d} type="button" onClick={() => setMonths(d)}
                        className="rounded-xl border px-4 py-3 text-start"
                        style={months === d ? { borderColor: meta.color, backgroundColor: `${meta.color}1a` } : undefined}>
                        <div className="font-semibold">{monthsText(d)}</div>
                        <div className="text-xs text-foreground/60">{classesText(DURATION_CLASSES[d])}</div>
                        <div className="mt-1 font-bold">{p ? local(p) ?? money(p) : ""}</div>
                        {p && local(p) && <div className="text-xs text-foreground/60">{chargedText(p)}</div>}
                      </button>
                    );
                  })}
                </div>
              </div>

              <Button type="button" size="lg" className="w-full text-white" style={{ backgroundColor: meta.color }}
                disabled={!price} onClick={() => setStep(2)}>
                {tr("Next: choose your time", "التالي: اختر موعدك")}
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && label && (
          <div className="mt-8">
            <div className="mb-4 flex items-center justify-between gap-2 rounded-xl border px-4 py-3">
              <div>
                <p className="text-sm text-foreground/60">{tr("Your package", "باقتك")}</p>
                <p className="font-semibold">
                  {classType === "group" ? tr("Group", "جماعي") : tr("Private", "خاص")} · {price && (local(price) ? `${local(price)} (${money(price)})` : money(price))} · {monthsText(months)} ({classesText(DURATION_CLASSES[months])})
                </p>
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => { forgetDraft(); setStep(1); }}>
                <ArrowLeft className="h-4 w-4" /> {tr("Change", "تغيير")}
              </Button>
            </div>

            {classType === "group" ? (
              <HungarianGroupPicker tr={tr} accentColor={meta.color} course={course} packageLabel={label} packageLocal={price ? local(price) : null} initialCountry={country}
                level={course === "hungarian" ? undefined : level}
                track={course === "arabic" ? track : undefined} />
            ) : (
              <>
                <PrivateClassCalendar language={course} accentColor={meta.color} standalone
                  initialPicks={draft?.picks} initialTimezone={draft?.timezone}
                  onPicks={(picks, timezone) => setPicked({ picks, timezone })} />
                {picked.picks.length > 0 && price && (
                  <div className="mt-4">
                    <p className="text-sm font-semibold">
                      {tr("Total", "الإجمالي")}: {((t: PackagePrice) => (local(t) ? `${local(t)} (${money(t)})` : money(t)))({ ...price, amount: price.amount * picked.picks.length })} · {classesText(DURATION_CLASSES[months] * picked.picks.length)}
                    </p>
                    {signedIn === false && (
                      <Button asChild size="lg" className="mt-3 w-full text-white" style={{ backgroundColor: meta.color }}>
                        <Link onClick={saveDraft} to={`/signup?redirect=${encodeURIComponent(`${isAr ? "/ar" : ""}/enroll/${course}`)}`}>{tr("Create an account to book", "أنشئ حساباً للحجز")}</Link>
                      </Button>
                    )}
                    {signedIn && (
                      <>
                        {price.currency === "EGP" && (
                          <Button type="button" size="lg" className="mt-3 w-full text-white" style={{ backgroundColor: meta.color }} onClick={payNow}>
                            {tr("Pay now with InstaPay or Vodafone Cash", "ادفع الآن بإنستا باي أو فودافون كاش")}
                          </Button>
                        )}
                        <PayLaterCard booking={booking} bank={price.currency !== "EGP"} />
                        {payFailed && <p className="mt-2 text-sm text-destructive">{tr("Something went wrong. Try again.", "حدثت مشكلة، حاول مرة أخرى.")}</p>}
                      </>
                    )}
                  </div>
                )}
              </>
            )}

            <Card className="mt-6">
              <CardContent className="p-6">
                <p className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-5 w-5" style={{ color: meta.color }} /> {tr("Step 3: payment", "الخطوة 3: الدفع")}
                </p>
                <p className="mt-2 text-sm text-foreground/70">
                  {classType === "group"
                    ? tr(
                      "Saving a seat is free. When the group has 3 students you get the payment details on Telegram (InstaPay or Vodafone Cash in Egypt, bank transfer elsewhere).",
                      "حجز المقعد مجاني. عندما تكتمل المجموعة بثلاثة طلاب تصلك تفاصيل الدفع على تيليجرام (إنستا باي أو فودافون كاش داخل مصر، وتحويل بنكي خارجها).")
                    : price?.currency !== "EGP" ? tr(
                      "Book now and pay later by bank transfer: message us on WhatsApp for the account details. Your booking details go to your private Telegram group. Each extra weekly day is charged as another package.",
                      "احجز الآن وادفع لاحقًا بتحويل بنكي: تواصل معنا على واتساب للحصول على بيانات الحساب. تصلك تفاصيل الحجز في مجموعة تيليجرام الخاصة بك. كل يوم إضافي في الأسبوع يُحسب كباقة إضافية.")
                    : tr(
                      "Pay now or later. Your booking details go to your private Telegram group, and after payment you get your class link and dashboard. Each extra weekly day is charged as another package.",
                      "ادفع الآن أو لاحقاً. تصلك تفاصيل الحجز في مجموعة تيليجرام الخاصة بك، وبعد الدفع يصلك رابط الحصة ولوحتك. كل يوم إضافي في الأسبوع يُحسب كباقة إضافية.")}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default CourseEnrollPage;
