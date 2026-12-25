import { deT } from "@/i18n/deRuntime";
import { Link } from "react-router-dom";
import { BookOpen, CalendarPlus, Dumbbell, Headphones, Layers, Users, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { nextClasses, type CourseSeat, type OtherCourse } from "@/lib/courseClasses";
import { getUserTimezone } from "@/lib/viewerTimezone";

type Tr = (en: string, ar: string) => string;

/** Her place in an English, Arabic or Hungarian group. */
export function CourseSeatCard({ seat, tr, locale }: { seat: CourseSeat; tr: Tr; locale: string }) {
  const next = nextClasses([{
    weekday: seat.day_of_week, start_time: seat.start_time, duration_minutes: seat.duration_min,
    timezone: seat.timezone, effective_from: seat.start_date,
  }], 1)[0];
  const tz = getUserTimezone();
  const when = next && new Intl.DateTimeFormat(locale, { weekday: "long", hour: "numeric", minute: "2-digit", timeZone: tz }).format(next);
  const due = seat.pay_due_at && new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(seat.pay_due_at));
  const status = {
    reserved: tr("Your seat is reserved. The group starts when 3 students join, then we send you the payment details.",
      "مقعدك محجوز. تبدأ المجموعة عند اكتمال 3 طلاب، ثم نرسل لك تفاصيل الدفع."),
    payment_due: due
      ? tr(deT`Your group is complete. Please pay before ${due}. The details are in your Telegram.`, `اكتملت مجموعتك. يُرجى الدفع قبل ${due}. التفاصيل على تيليجرام.`)
      : tr("Your group is complete. The payment details are in your Telegram.", "اكتملت مجموعتك. تفاصيل الدفع على تيليجرام."),
    paid: tr("Payment confirmed. Your seat is yours.", "تم تأكيد الدفع، ومقعدك محجوز لك."),
    active: tr("Your group has started.", "بدأت مجموعتك."),
  }[seat.status];
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="h-4 w-4" aria-hidden="true" /> {tr("Your group", "مجموعتك")}
          {seat.level ? ` · ${tr("Level", "المستوى")} ${String(seat.level).replace(/\D/g, "") || seat.level}` : ""}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {when && (
          <p className="text-sm">
            <span className="font-medium">{tr("Every ", "كل ")}{when}</span>{" "}
            <span className="text-xs text-muted-foreground">· {seat.duration_min} {tr("min", "دقيقة")} · {tr("your local time", "بتوقيتك المحلي")}</span>
          </p>
        )}
        {seat.price_label && <p className="text-sm text-muted-foreground" dir="auto">{seat.price_label}</p>}
        <p className="text-sm">{status}</p>
        {seat.meeting_url && (
          <Button asChild className="min-h-11">
            <a href={seat.meeting_url} target="_blank" rel="noopener noreferrer"><Video className="me-1.5 h-4 w-4" aria-hidden="true" />{tr("Join the class", "دخول الحصة")}</a>
          </Button>
        )}
        {seat.link_code && (
          <Button asChild variant={seat.meeting_url ? "outline" : "default"} className="min-h-11">
            <a href={`https://t.me/learnkoreanwithkloversbot?start=${encodeURIComponent(seat.link_code)}`} target="_blank" rel="noopener noreferrer">
              {tr("Connect Telegram to get your messages", "اربط تيليجرام لتصلك الرسائل")}
            </a>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

const LINKS: Record<OtherCourse, { to: string; ar: string; en: string; icon: typeof BookOpen; twin: boolean }[]> = {
  hungarian: [
    { to: "/hu/listen", en: "Recordings and my progress", ar: "التسجيلات وتقدّمي", icon: Headphones, twin: false },
    { to: "/learn-hungarian/levels", en: "Hungarian levels", ar: "مستويات المجرية", icon: Layers, twin: true },
    { to: "/practice/hungarian", en: "Practise", ar: "تدرّب", icon: Dumbbell, twin: true },
    { to: "/learn-hungarian/articles", en: "Hungarian articles", ar: "مقالات عن المجرية", icon: BookOpen, twin: true },
  ],
  english: [{ to: "/practice/english", en: "Practise", ar: "تدرّب", icon: Dumbbell, twin: true },
    { to: "/learn-english/levels", en: "English levels", ar: "مستويات الإنجليزية", icon: Layers, twin: true },
    { to: "/learn-english/articles", en: "English articles", ar: "مقالات عن الإنجليزية", icon: BookOpen, twin: true }],
  arabic: [{ to: "/practice/arabic", en: "Practise", ar: "تدرّب", icon: Dumbbell, twin: true },
    { to: "/learn-arabic/levels", en: "Arabic levels", ar: "مستويات العربية", icon: Layers, twin: true },
    { to: "/learn-arabic/articles", en: "Arabic articles", ar: "مقالات عن العربية", icon: BookOpen, twin: true }],
};

/** What there is to study in her own language, and how to book more. */
export function CourseLinksCard({ course, tr, isAr }: { course: OtherCourse; tr: Tr; isAr: boolean }) {
  const items = [...LINKS[course], { to: `/enroll/${course}`, en: "Book more classes", ar: "احجز حصصاً أخرى", icon: CalendarPlus, twin: false }];
  return (
    <Card>
      <CardHeader className="pb-3"><CardTitle className="text-base">{tr("Study and book", "ادرس واحجز")}</CardTitle></CardHeader>
      <CardContent className="grid gap-2 sm:grid-cols-2">
        {items.map(({ to, en, ar, icon: Icon, twin }) => (
          <Link key={to} to={isAr && twin ? `/ar${to}` : to}
            className="flex min-h-12 items-center gap-2 rounded-xl border border-border px-3 text-sm font-medium hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground">
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" /> {tr(en, ar)}
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
