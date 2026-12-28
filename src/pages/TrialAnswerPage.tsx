import { useLanguage } from "@/contexts/LanguageContext";
import { deT } from "@/i18n/deRuntime";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { supabase } from "@/integrations/supabase/client";
import { useCourseLang } from "@/components/course/CourseShell";
import { COURSE_BRAND, type SisterCourse } from "@/lib/courseBrand";
import { COURSE_LANGUAGES } from "@/lib/courses";
import { wallToInstant } from "@/lib/courseClasses";

interface Answer {
  first_name: string; course: SisterCourse; slot_date: string; start_time: string; timezone: string | null;
  answer: "yes" | "no" | null; booking_status: string; started: boolean;
}

/** /trial-answer/:token: "will you come?" for the Hungarian, English and Arabic trials. */
export default function TrialAnswerPage() {
  useLanguage(); // render again once the reader's language table has loaded
  const { token } = useParams();
  const { isAr, tr, at } = useCourseLang();
  const [row, setRow] = useState<Answer | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error" | "full">("loading");
  useSEO({ title: tr("Your trial class", "حصتك التجريبية"), description: "", noindex: true });

  const call = useCallback(async (answer: "yes" | "no" | null) => {
    setState("loading");
    const { data, error } = await supabase.rpc("answer_personal_trial" as never, { p_token: token, p_answer: answer } as never) as
      { data: Answer[] | null; error: { message: string; code?: string } | null };
    if (error) {
      setState(/slot_full/.test(error.message) ? "full" : error.code === "22P02" ? "missing" : "error");
      return;
    }
    setRow(data?.[0] ?? null);
    setState(data?.length ? "ready" : "missing");
  }, [token]);
  useEffect(() => { void call(null); }, [call]);

  const brand = COURSE_BRAND[row?.course ?? "english"];
  const site = row && COURSE_LANGUAGES.find((l) => l.key === row.course)!;
  const when = row && new Intl.DateTimeFormat(isAr ? "ar-EG-u-nu-latn" : "en-GB", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" })
    .format(wallToInstant(row.slot_date, row.start_time, row.timezone || "Africa/Cairo"));
  const button = "flex min-h-12 w-full items-center justify-center rounded-full border-2 px-4 text-center font-bold";
  const dark = { backgroundColor: brand.ink, color: brand.accent, borderColor: brand.ink };
  const another = site && <Link to={at(site.trial)} className={button} style={dark}>{tr("Pick another day", "اختر يومًا آخر")}</Link>;

  return (
    <main id="main-content" dir={isAr ? "rtl" : "ltr"} className="flex min-h-screen items-center justify-center p-4" style={{ backgroundColor: brand.paper, color: brand.ink }}>
      <div className="w-full max-w-md space-y-4 rounded-2xl border-2 bg-white p-6 text-center" style={{ borderColor: brand.ink }} role="status">
        {state === "loading" && <p>{tr("One moment…", "لحظة من فضلك…")}</p>}
        {state === "missing" && <p>{tr("This link is not valid. Please open the one in your latest letter.", "هذا الرابط غير صالح. يُرجى فتح الرابط الموجود في آخر رسالة.")}</p>}
        {state === "error" && <><p>{tr("We could not save that. Please try again.", "لم نتمكن من الحفظ. يُرجى المحاولة مرة أخرى.")}</p>
          <button type="button" className={button} style={dark} onClick={() => void call(null)}>{tr("Try again", "إعادة المحاولة")}</button></>}
        {state === "full" && <><p>{tr("Your place was taken in the meantime.", "حُجز المقعد في هذه الأثناء.")}</p>{another}</>}
        {state === "ready" && row && site && (
          <>
            <h1 className="text-2xl font-extrabold">{tr(deT`Hi ${row.first_name}`, `مرحبًا ${row.first_name}`)}</h1>
            <p>{tr(deT`Your free ${site.en} trial class`, `حصة ${site.ar} التجريبية المجانية`)}<br /><b>{when}</b><br /><span className="text-sm">{tr("your local time", "بتوقيتك المحلي")}</span></p>
            {row.started ? <><p>{tr("This class has already started.", "بدأت هذه الحصة بالفعل.")}</p>{another}</>
              : row.booking_status === "cancelled" && row.answer !== "no" ? <><p>{tr("This booking was cancelled.", "أُلغي هذا الحجز.")}</p>{another}</>
              : row.answer === "yes" ? (
                <><p className="text-lg font-bold">{tr("Thank you. See you in class!", "شكرًا، نلتقي في الحصة!")}</p>
                  <button type="button" className="min-h-11 text-sm underline" onClick={() => void call("no")}>{tr("I cannot come after all", "تعذّر الحضور")}</button></>
              ) : row.answer === "no" ? (
                <><p className="font-bold">{tr("Thank you for telling us. Your place is free for someone else.", "شكرًا على إبلاغنا. أصبح المقعد متاحًا لشخص آخر.")}</p>{another}
                  <button type="button" className="min-h-11 text-sm underline" onClick={() => void call("yes")}>{tr("I can come after all", "سأتمكن من الحضور")}</button></>
              ) : (
                <><p className="text-lg font-bold">{tr("Will you come?", "هل ستحضر؟")}</p>
                  <button type="button" className={button} style={dark} onClick={() => void call("yes")}>{tr("Yes, I will come", "نعم، سأحضر")}</button>
                  <button type="button" className={button} style={{ borderColor: brand.ink }} onClick={() => void call("no")}>{tr("No, I cannot come", "لا، لن أتمكن من الحضور")}</button></>
              )}
          </>
        )}
      </div>
    </main>
  );
}
