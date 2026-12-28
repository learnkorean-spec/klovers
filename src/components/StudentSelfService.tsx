import { de, deT } from "@/i18n/deRuntime";
/**
 * What a student can say for herself — and what saying it does NOT do.
 *
 * Two buttons: "I attended this lesson" and "I paid". Both file a CLAIM. Neither
 * counts a class nor marks money as received: `student_confirm_private_session`
 * stamps `student_confirmed_at`, `student_submit_payment_claim` writes a row in
 * `student_payment_claims`, and Re's confirmation is the only thing that moves a
 * balance or writes `paid_on`. A student can never move her own numbers.
 *
 * The receipt is part of that same asymmetry. She uploads the image; it settles
 * nothing. It exists so the person who DOES settle it is looking at something
 * other than a typed number.
 *
 * AND SHE HAS TO BE ABLE TO SEE THE NUMBERS SHE IS BEING ASKED ABOUT
 * The payment letter names the classes she was taught, by date. This page used
 * to answer the same question with a total — "3 lessons confirmed so far" —
 * which is a number she can neither check nor argue with. A student asked for
 * money on the strength of a count she cannot see the working of is being asked
 * to take somebody's word for it. So the dates are here, read from the same
 * rows the letter reads, and the amount owed is stated as owed rather than as
 * what the package costs.
 *
 * COUNTED AGAINST THE ACTIVE PACKAGE ONLY (28 Sep 2026)
 * "Used" and "left" are counted from the sessions whose bundle_id is the active
 * bundle. Counting every counted session ever made a renewed student read
 * "13 of 12 taught · 0 left" on a package she had only just started.
 *
 * HER WEEKLY CLASS (28 Sep 2026)
 * The weekly class time and the meeting link are shown here too, in the
 * viewer's own time zone, as one block (start + duration) even when the class
 * crosses midnight.
 *
 * WHY THIS EXISTS SEPARATELY FROM StudentAttendanceRequest
 * That card is built on `enrollments` and unlocks only for a group enrolment
 * that is APPROVED and PAID. Every private student — the only students who have
 * a bundle and a weekly lesson — saw "Attendance is available after payment" and
 * could do nothing. Their world is `teacher_students` + `student_bundles` +
 * `student_class_sessions`, which is what this reads.
 *
 * It renders nothing at all for a student who has no roster row, so it is safe
 * to mount beside the group card for everyone. StudentDashboard also mounts it
 * directly for a private student who has no group enrolment at all.
 *
 * VISUAL PASS (22 Sep 2026): the "Payment" card was restyled to the current
 * brand palette (see reference/BRAND_PALETTE_REFERENCE.md — yellow #FFFF00,
 * charcoal #2E2E2E, ivory #FFF9EC, plus the functional correct/wrong tokens).
 */
import PrivateClassCalendar from "@/components/PrivateClassCalendar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchTelegramConnectUrl } from "@/lib/privateConfirmed";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import { AlertTriangle, CheckCircle2, Clock, Loader2, Paperclip, Wallet, XCircle } from "lucide-react";
import KloverIcon from "@/components/KloverIcon";
import { useLanguage } from "@/contexts/LanguageContext";
import { INSTAPAY_NUMBER, WHATSAPP_BASE } from "@/lib/siteConfig";
import { amountDue } from "@/types/students";

interface Props {
  userId: string;
  /**
   * Show only the Payment card. My Lessons (English/Voca students) already
   * shows the schedule and bundle itself; it mounts this just for paying.
   */
  paymentOnly?: boolean;
  /**
   * Brand accent for a sibling brand (Voca maroon). When set, the "due" box,
   * the primary button and the card icon use it instead of the Klovers
   * yellow / KloverIcon. Unset = the Klovers look, unchanged.
   */
  accent?: string;
}

interface Bundle {
  id: string;
  label: string | null;
  total_classes: number;
  total_price: number;
  currency: string | null;
  paid_on: string | null;
  note: string | null;
}

interface SessionRow {
  id: string;
  bundle_id: string | null;
  session_date: string;
  start_time: string | null;
  outcome: string;
  counted: boolean;
  student_confirmed_at: string | null;
}

interface Claim {
  id: string;
  amount: number;
  currency: string;
  paid_on: string;
  method: string;
  status: string;
  receipt_path: string | null;
}

interface WeeklyClass {
  id: string;
  weekday: number; // 0 = Sunday, same as Date.getUTCDay()
  start_time: string; // "HH:MM:SS" wall-clock in `timezone`
  duration_minutes: number;
  timezone: string;
  effective_from: string | null;
  effective_to: string | null;
}

// The value is what gets stored (Re reads it in MONEY IN); only the label is translated.
// Egypt: InstaPay or Vodafone Cash. Any other currency: bank transfer (Re, 28 Dec 2026).
const paymentMethods = (currency: string | null | undefined) =>
  (currency || "EGP") === "EGP" ? ["InstaPay", "Vodafone Cash"] : ["Bank transfer"];
const PAYMENT_METHOD_AR: Record<string, string> = {
  "Vodafone Cash": "فودافون كاش",
  Fawry: "فوري",
  InstaPay: "إنستا باي",
  "Bank transfer": "تحويل بنكي",
  Other: "أخرى",
};
const PAYMENT_METHOD_ID: Record<string, string> = {
  "Vodafone Cash": "Vodafone Cash",
  Fawry: "Fawry",
  InstaPay: "InstaPay",
  "Bank transfer": "Transfer bank",
  Other: "Lainnya",
};
// Display only — the stored currency code never changes.
const CURRENCY_AR: Record<string, string> = { USD: "دولار", EGP: "جنيه", EUR: "يورو", SAR: "ريال", AED: "درهم" };
// Display only — the stored currency code never changes.
const CURRENCY_ID: Record<string, string> = { USD: "USD", EGP: "EGP", EUR: "EUR", SAR: "SAR", AED: "AED" };

/** A phone screenshot is the usual case; 8 MB covers one comfortably. */
const MAX_RECEIPT_BYTES = 8 * 1024 * 1024;

/** Today in Cairo as YYYY-MM-DD — the calendar the school runs on. */
function cairoToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

function formatDate(iso: string, isAr = false, isId = false): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString(isAr ? "ar-EG-u-nu-latn" : isId ? "id-ID" : "en-GB", {
    weekday: "short", day: "numeric", month: "short", timeZone: "UTC",
  });
}

/** How far `tz` is ahead of UTC at instant `t`, in ms. */
function tzOffsetMs(t: number, tz: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(t));
  const get = (k: string) => Number(parts.find(p => p.type === k)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"), get("second"));
  return asUtc - Math.floor(t / 1000) * 1000;
}

/**
 * The next start of a weekly class as a real instant. The class is stored as
 * the teacher's wall-clock time in her zone; the viewer's browser then shows it
 * in her own zone. A class still running counts as "next" until it ends.
 */
function nextStart(c: WeeklyClass, now = Date.now()): Date | null {
  const [hh, mm] = c.start_time.split(":").map(Number);
  let today: string;
  try {
    today = new Intl.DateTimeFormat("en-CA", { timeZone: c.timezone }).format(new Date(now));
  } catch {
    return null; // unknown zone name — show nothing rather than a wrong time
  }
  const [y, m, d] = today.split("-").map(Number);
  for (let i = 0; i < 8; i++) {
    const wall = Date.UTC(y, m - 1, d + i, hh, mm);
    if (new Date(wall).getUTCDay() !== c.weekday) continue;
    const start = wall - tzOffsetMs(wall, c.timezone);
    if (start + c.duration_minutes * 60_000 > now) return new Date(start);
  }
  return null;
}

/**
 * Arabic filenames, spaces and "IMG_٢٠٢٦(1).jpg" all arrive here. The bucket
 * key has to survive a URL, so only the extension is kept from what the phone
 * called it and the rest is ours.
 */
function receiptKey(userId: string, file: File): string {
  const dot = file.name.lastIndexOf(".");
  const ext = dot > -1 ? file.name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "") : "jpg";
  return `${userId}/receipt-${Date.now()}.${ext || "jpg"}`;
}

/** Icon + colour + label for one claim's status — never colour alone (brand rule). */
function claimStatusMeta(status: string, tr: (en: string, ar: string, id?: string) => string) {
  if (status === "approved") {
    return { Icon: CheckCircle2, label: tr("Confirmed", "مؤكَّد", "Dikonfirmasi"), cls: "border-correct/30 bg-correct/10 text-correct" };
  }
  if (status === "rejected") {
    return { Icon: XCircle, label: tr("Not found", "لم يُعثر عليه", "Tidak ditemukan"), cls: "border-wrong/30 bg-wrong-surface text-wrong" };
  }
  return { Icon: Clock, label: tr("Waiting", "بانتظار التأكيد", "Menunggu"), cls: "border-border bg-muted text-muted-foreground" };
}

const StudentSelfService = ({ userId, paymentOnly = false, accent }: Props) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  const tr = (en: string, ar: string, id?: string) => (isAr ? ar : isId ? id ?? de(en) : de(en));
  const methodLabel = (m: string) => (isAr ? PAYMENT_METHOD_AR[m] ?? m : isId ? PAYMENT_METHOD_ID[m] ?? m : m);
  const currencyLabel = (c: string | null | undefined) => (c ? (isAr ? CURRENCY_AR[c] ?? c : isId ? CURRENCY_ID[c] ?? c : c) : "");

  const [loading, setLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [meetingUrl, setMeetingUrl] = useState<string | null>(null);
  const [telegramUrl, setTelegramUrl] = useState<string | null>(null);
  const [bundle, setBundle] = useState<Bundle | null>(null);
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [weekly, setWeekly] = useState<WeeklyClass[]>([]);
  const [claims, setClaims] = useState<Claim[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [booking, setBooking] = useState<{ id: string; inReview: boolean } | null>(null);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("EGP");
  const [paidOn, setPaidOn] = useState(cairoToday());
  const [method, setMethod] = useState("InstaPay");
  const payMethod = paymentMethods(currency).includes(method) ? method : paymentMethods(currency)[0];
  const [senderName, setSenderName] = useState("");
  const [note, setNote] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);

  const load = useCallback(async () => {
    const { data: roster, error: rosterError } = await supabase
      .from("teacher_students")
      .select("id, meeting_url")
      .eq("user_id", userId)
      .maybeSingle();

    if (rosterError) {
      console.error("[StudentSelfService] failed to load roster:", rosterError);
      setLoading(false);
      return;
    }

    if (!roster?.id) {
      setStudentId(null);
      setLoading(false);
      return;
    }
    setStudentId(roster.id);
    setMeetingUrl((roster as { meeting_url?: string | null }).meeting_url ?? null);

    const [bundleRes, sessionRes, classRes, claimRes] = await Promise.all([
      supabase
        .from("student_bundles")
        .select("id, label, total_classes, total_price, credit_applied, currency, paid_on, note")
        .eq("student_id", roster.id)
        .eq("status", "active")
        .order("purchased_on", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("student_class_sessions")
        .select("id, bundle_id, session_date, start_time, outcome, counted, student_confirmed_at")
        .eq("student_id", roster.id)
        .order("session_date", { ascending: false })
        .limit(200),
      supabase
        .from("teacher_student_classes")
        .select("id, weekday, start_time, duration_minutes, timezone, effective_from, effective_to")
        .eq("student_id", roster.id),
      supabase
        .from("student_payment_claims")
        .select("id, amount, currency, paid_on, method, status, receipt_path")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    // What is still due: money already received toward this package comes off.
    const raw = (bundleRes.data ?? null) as (Bundle & { credit_applied?: number | null }) | null;
    const b = raw && { ...raw, total_price: amountDue(raw) };
    setBundle(b);
    if (b?.currency) setCurrency(b.currency);
    // Booked on the website and not paid: the receipt goes to that booking.
    const bookingId = b && !b.paid_on ? b.note?.match(/^enrollment:([0-9a-f-]{36})$/)?.[1] : undefined;
    if (bookingId) {
      const { data: enr, error: enrError } = await supabase
        .from("enrollments").select("id, approval_status").eq("id", bookingId).maybeSingle();
      if (enrError) console.error("[StudentSelfService] booking lookup failed:", enrError);
      setBooking(enr ? { id: enr.id, inReview: enr.approval_status === "UNDER_REVIEW" } : null);
    } else setBooking(null);
    setSessions((sessionRes.data ?? []) as SessionRow[]);
    const today = cairoToday();
    setWeekly(
      ((classRes.data ?? []) as WeeklyClass[]).filter(
        c => (!c.effective_from || c.effective_from <= today) && (!c.effective_to || c.effective_to >= today),
      ),
    );
    setClaims((claimRes.data ?? []) as Claim[]);
    setLoading(false);
  }, [userId]);

  useEffect(() => { void load(); }, [load]);
  // No Telegram yet means no class details or reminders: offer the bot link.
  useEffect(() => {
    if (studentId) void fetchTelegramConnectUrl().then(setTelegramUrl);
  }, [studentId]);

  /**
   * The classes charged to the ACTIVE package, oldest first — the same rows,
   * in the same order, as the list in the payment letter. Ordered here rather
   * than in the query because the query is shared with the confirm strip
   * above, which wants the newest lesson first.
   */
  const taught = useMemo(
    () => sessions
      .filter(s => s.counted && (!bundle || s.bundle_id === bundle.id))
      .sort((a, b) => a.session_date.localeCompare(b.session_date)),
    [sessions, bundle],
  );
  const allTaught = useMemo(() => sessions.filter(s => s.counted).length, [sessions]);
  const used = taught.length;
  const remaining = bundle ? Math.max(0, bundle.total_classes - used) : 0;
  const owes = !!bundle && !bundle.paid_on;

  // A lesson can be claimed once it is in the past and has not been settled yet.
  const toConfirm = useMemo(() => {
    const today = cairoToday();
    return sessions.filter(
      s => s.session_date <= today && !s.counted && s.outcome === "scheduled"
    );
  }, [sessions]);

  /** Each weekly class with its next real start, soonest first. */
  const upcoming = useMemo(
    () => weekly
      .map(c => ({ c, start: nextStart(c) }))
      .filter((x): x is { c: WeeklyClass; start: Date } => x.start !== null)
      .sort((a, b) => a.start.getTime() - b.start.getTime()),
    [weekly],
  );
  const locale = isAr ? "ar-EG-u-nu-latn" : isId ? "id-ID" : "en-GB";
  const fmtTime = (d: Date) => d.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const fmtDay = (d: Date) => d.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });

  /** Opens the form on the figure she is being asked for — still editable, because a part payment is a real thing. */
  function openClaimForm() {
    if (!amount && bundle) setAmount(String(bundle.total_price));
    setShowForm(true);
  }

  async function confirmSession(id: string) {
    setBusy(id);
    const { error } = await supabase.rpc("student_confirm_private_session", {
      p_session_id: id,
    } as never);
    setBusy(null);
    if (error) {
      toast({ title: tr("Could not send that", "تعذّر الإرسال", "Tidak dapat mengirim"), description: error.message, variant: "destructive" });
      return;
    }
    toast({
      title: tr("Sent to your teacher", "تم الإرسال إلى المعلّمة", "Terkirim ke gurumu"),
      description: tr(
        "She confirms it, and then it comes off your balance.",
        "بعد تأكيد المعلّمة تُخصم الحصة من الرصيد.",
        "Setelah dikonfirmasi oleh gurumu, kelas ini akan dikurangi dari saldomu.",
      ),
    });
    void load();
  }

  async function submitClaim() {
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) {
      toast({ title: tr("Enter the amount you paid", "يُرجى كتابة المبلغ المدفوع", "Masukkan jumlah yang kamu bayar"), variant: "destructive" });
      return;
    }
    if (receipt && receipt.size > MAX_RECEIPT_BYTES) {
      toast({
        title: tr("That image is too large", "الصورة كبيرة جدًا", "Gambar itu terlalu besar"),
        description: tr("Send one under 8 MB.", "يُرجى إرسال صورة أصغر من 8 ميغابايت.", "Kirim yang ukurannya di bawah 8 MB."),
        variant: "destructive",
      });
      return;
    }
    setBusy("claim");

    // The upload goes first and its failure stops the claim: a claim that says
    // "receipt attached" with no file behind it is worse than no claim at all,
    // and the form is still on screen with everything she typed still in it.
    let receiptPath: string | null = null;
    if (receipt) {
      const key = receiptKey(userId, receipt);
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(key, receipt, { upsert: false, contentType: receipt.type || undefined });
      if (uploadError) {
        setBusy(null);
        toast({
          title: tr("The image did not send", "تعذّر إرسال الصورة", "Gambar gagal terkirim"),
          description: uploadError.message,
          variant: "destructive",
        });
        return;
      }
      receiptPath = key;
    }

    const { error } = await supabase.rpc("student_submit_payment_claim", {
      p_amount: value,
      p_currency: currency,
      p_paid_on: paidOn,
      p_method: payMethod,
      p_sender_name: senderName || null,
      p_note: note || null,
      p_bundle_id: bundle?.id ?? null,
      p_receipt_path: receiptPath,
    } as never);
    setBusy(null);
    if (error) {
      toast({ title: tr("Could not send that", "تعذّر الإرسال", "Tidak dapat mengirim"), description: error.message, variant: "destructive" });
      return;
    }
    toast({
      title: tr("Thank you: sent", "شكرًا: تم الإرسال", "Terima kasih: terkirim"),
      description: tr("Your teacher will confirm it shortly.", "ستؤكّده المعلّمة قريبًا.", "Gurumu akan segera mengonfirmasinya."),
    });
    setShowForm(false);
    setAmount("");
    setNote("");
    setSenderName("");
    setReceipt(null);
    void load();
  }

  if (loading) return <Skeleton className="h-40 w-full rounded-lg" />;
  // Not a private student — this card has nothing to say.
  if (!studentId) return null;

  return (
    <div className="space-y-4">
      {!paymentOnly && (
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <KloverIcon name="calendar-check" className="h-7 w-7" />
            {tr("My lessons", "حصصي", "Pelajaranku")}
          </CardTitle>
          {bundle && (
            <p className="text-sm text-muted-foreground">
              {tr(
                deT`${used} of ${bundle.total_classes} taught · ${remaining} left`,
                `المُنجَز ${used} من ${bundle.total_classes} · المتبقي ${remaining}`,
                `${used} dari ${bundle.total_classes} selesai · sisa ${remaining}`,
              )}
              {bundle.label && !isAr ? ` · ${bundle.label}` : ""}
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {/* The weekly class, in the viewer's own time — one block, even across midnight. */}
          {upcoming.length > 0 && (
            <div className="space-y-2 rounded-lg border bg-ivory p-3 text-charcoal dark:bg-card dark:text-foreground">
              <p className="text-sm font-medium">{tr("Next class", "الحصة القادمة", "Kelas berikutnya")}</p>
              {upcoming.map(({ c, start }) => {
                const end = new Date(start.getTime() + c.duration_minutes * 60_000);
                return (
                  <p key={c.id} className="text-sm">
                    {fmtDay(start)} · <span dir="ltr" className="inline-block whitespace-nowrap">{fmtTime(start)} – {fmtTime(end)}</span>
                  </p>
                );
              })}
              <p className="text-xs text-muted-foreground">
                {tr("Shown in your local time.", "المواعيد بالتوقيت المحلي للجهاز.", "Ditampilkan sesuai waktu lokalmu.")}
              </p>
              {meetingUrl && (
                <Button asChild size="sm" className="w-full sm:w-auto">
                  <a href={meetingUrl} target="_blank" rel="noreferrer">
                    {tr("Join the class", "الانضمام إلى الحصة", "Gabung ke kelas")}
                  </a>
                </Button>
              )}
            </div>
          )}

          {telegramUrl && (
            <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
              <a href={telegramUrl} target="_blank" rel="noreferrer">
                {tr(
                  "Connect Telegram for class details and reminders",
                  "اربط تيليجرام لتصلك تفاصيل الحصص والتذكيرات",
                  "Hubungkan Telegram untuk detail dan pengingat kelas",
                )}
              </a>
            </Button>
          )}

          <PrivateClassCalendar language="student" accentColor={accent ?? undefined} />

          {toConfirm.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {tr(
                "Nothing waiting. After a lesson, it appears here to confirm.",
                "لا يوجد ما ينتظر التأكيد. بعد كل حصة تظهر هنا لتأكيدها.",
                "Belum ada yang menunggu. Setelah kelas, akan muncul di sini untuk dikonfirmasi.",
              )}
            </p>
          ) : (
            toConfirm.map(s => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium">{formatDate(s.session_date, isAr, isId)}</p>
                  <p className="text-xs text-muted-foreground">
                    {s.student_confirmed_at
                      ? tr("Sent, waiting for your teacher", "تم الإرسال، بانتظار المعلّمة", "Terkirim, menunggu gurumu")
                      : tr("Did this lesson happen?", "هل تمّ حضور هذه الحصة؟", "Apakah kelas ini sudah berlangsung?")}
                  </p>
                </div>
                {s.student_confirmed_at ? (
                  <Badge variant="secondary" className="gap-1">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {tr("Waiting", "بانتظار التأكيد", "Menunggu")}
                  </Badge>
                ) : (
                  <Button size="sm" disabled={busy === s.id} onClick={() => void confirmSession(s.id)}>
                    {busy === s.id ? <Loader2 className="h-4 w-4 animate-spin" /> : tr("I attended", "تمّ الحضور", "Saya hadir")}
                  </Button>
                )}
              </div>
            ))
          )}

          {/* The dates, not the count. This is the list the payment letter
              quotes; a student asked for money should be able to read the same
              rows the ask was built from. */}
          {(taught.length > 0 || allTaught > 0) && (
            <div className="rounded-lg border p-3">
              <p className="mb-1.5 flex items-center gap-1.5 text-sm font-medium">
                <CheckCircle2 className="h-4 w-4" />
                {tr("Lessons counted on this package", "الحصص المحسوبة في هذه الباقة", "Kelas yang dihitung di paket ini")}
              </p>
              {taught.length > 0 ? (
                <ul className="space-y-0.5">
                  {taught.map(s => (
                    <li key={s.id} className="text-sm text-muted-foreground">
                      {formatDate(s.session_date, isAr, isId)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {tr("None yet on this package.", "لا توجد حصص محسوبة في هذه الباقة بعد.", "Belum ada di paket ini.")}
                </p>
              )}
              {bundle && (
                <p className="mt-2 text-xs text-muted-foreground">
                  {remaining === 0
                    ? tr("This package is fully used.", "استُخدمت الباقة بالكامل.", "Paket ini sudah habis dipakai.")
                    : tr(
                        deT`${remaining} lesson${remaining === 1 ? "" : "s"} left on this package.`,
                        `المتبقي في الباقة: ${remaining} ${remaining === 1 ? "حصة" : "حصص"}.`,
                        `Sisa ${remaining} kelas di paket ini.`,
                      )}
                </p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {tr(deT`${allTaught} lessons in total since the start.`, `إجمالي الحصص منذ البداية: ${allTaught}.`, `Total ${allTaught} kelas sejak awal.`)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      )}

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2" style={accent ? { color: accent } : undefined}>
            {accent ? <Wallet className="h-5 w-5" /> : <KloverIcon name="game-lucky-bag" className="h-7 w-7" />}
            {tr("Payment", "الدفع", "Pembayaran")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* Due / received — always paired with an icon, never colour alone. */}
          {bundle && (
            owes ? (
              <div
                className={accent
                  ? "flex items-start gap-2 rounded-lg p-3 text-white"
                  : "card-edge flex items-start gap-2 rounded-lg bg-klovers-yellow p-3 text-charcoal dark:bg-card dark:text-foreground"}
                style={accent ? { backgroundColor: accent } : undefined}
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="text-sm font-medium">
                  {tr(
                    deT`${bundle.total_price} ${bundle.currency ?? ""} due for this package.`,
                    `المستحق: ${bundle.total_price} ${currencyLabel(bundle.currency)}`,
                    `${bundle.total_price} ${currencyLabel(bundle.currency)} belum dibayar untuk paket ini.`,
                  )}
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-correct/30 bg-correct/10 p-3 text-correct">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <p className="text-sm font-medium">
                  {tr("Received, thank you.", "تم الاستلام، شكرًا.", "Sudah diterima, terima kasih.")}
                </p>
              </div>
            )
          )}

          <div className="rounded-lg border bg-ivory p-3 text-sm text-charcoal dark:bg-card dark:text-foreground">
            <p className="font-medium">{tr("How to pay", "طريقة الدفع", "Cara membayar")}</p>
            <p className="text-muted-foreground">
              {(bundle?.currency || "EGP") === "EGP" ? (
                <>
                  {tr("InstaPay on", "إنستا باي على الرقم", "InstaPay ke")}{" "}
                  <span className="inline-block whitespace-nowrap font-semibold" dir="ltr">{INSTAPAY_NUMBER}</span>.{" "}
                  {tr("Or Vodafone Cash: ask for the number on WhatsApp.", "أو فودافون كاش: يُطلب الرقم على واتساب.", "Atau Vodafone Cash: minta nomornya lewat WhatsApp.")}
                </>
              ) : tr("Bank transfer. Message us on WhatsApp for the account details.", "تحويل بنكي. بيانات الحساب تُطلب على واتساب.", "Transfer bank. Hubungi kami lewat WhatsApp untuk data rekening.")}{" "}
              <a href={WHATSAPP_BASE} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground underline">{tr("WhatsApp", "واتساب", "WhatsApp")}</a>
            </p>
          </div>

          {booking ? (
            booking.inReview ? (
              <p className="rounded-lg border p-3 text-sm">
                {tr("We have your receipt. Your teacher is checking it.", "وصل الإيصال، والمعلّمة تراجعه الآن.", "Bukti sudah kami terima dan sedang diperiksa gurumu.")}
              </p>
            ) : (
              <Button
                asChild
                className="h-auto min-h-10 w-full whitespace-normal"
                style={accent ? { backgroundColor: accent, color: "#ffffff" } : undefined}
              >
                <a href={`/pay/${booking.id}`}>
                  {tr("Pay or upload the receipt", "الدفع أو رفع صورة الإيصال", "Bayar atau unggah bukti")}
                </a>
              </Button>
            )
          ) : !showForm ? (
            <Button
              variant={owes ? "default" : "outline"}
              className="h-auto min-h-10 w-full whitespace-normal"
              style={accent && owes ? { backgroundColor: accent, color: "#ffffff" } : undefined}
              onClick={openClaimForm}
            >
              {tr("I have paid: upload the receipt", "تمّ الدفع: رفع صورة الإيصال", "Sudah bayar: unggah bukti")}
            </Button>
          ) : (
            <div className="space-y-2 rounded-lg border bg-ivory p-3 dark:bg-card">
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-xs">
                  {tr("Amount", "المبلغ", "Jumlah")}
                  <input
                    type="number"
                    inputMode="decimal"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm"
                  />
                </label>
                <label className="text-xs">
                  {tr("Currency", "العملة", "Mata uang")}
                  <input
                    value={currency}
                    onChange={e => setCurrency(e.target.value.toUpperCase())}
                    className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm"
                  />
                </label>
                <label className="text-xs">
                  {tr("Date paid", "تاريخ الدفع", "Tanggal bayar")}
                  <input
                    type="date"
                    max={cairoToday()}
                    value={paidOn}
                    onChange={e => setPaidOn(e.target.value)}
                    className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm"
                  />
                </label>
                <label className="text-xs">
                  {tr("How you paid", "طريقة الدفع", "Cara bayar")}
                  <select
                    value={payMethod}
                    onChange={e => setMethod(e.target.value)}
                    className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm"
                  >
                    {paymentMethods(currency).map(m => <option key={m} value={m}>{methodLabel(m)}</option>)}
                  </select>
                </label>
              </div>

              {/* The one field here that is not somebody's memory. Optional on
                  purpose: a student who paid at a kiosk and kept no screenshot
                  must still be able to say so. */}
              <label className="block text-xs">
                {tr("Photo of the receipt (optional)", "صورة الإيصال (اختياري)", "Foto bukti bayar (opsional)")}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={e => setReceipt(e.target.files?.[0] ?? null)}
                  className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm file:me-2 file:rounded file:border-0 file:bg-klovers-yellow file:px-2 file:py-0.5 file:text-xs file:font-medium file:text-charcoal"
                />
                {receipt && (
                  <span className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Paperclip className="h-3 w-3" />
                    {receipt.name}
                  </span>
                )}
              </label>

              <label className="block text-xs">
                {tr("Name or number it came from (optional)", "الاسم أو الرقم الذي تم التحويل منه (اختياري)", "Nama atau nomor pengirim (opsional)")}
                <input
                  value={senderName}
                  onChange={e => setSenderName(e.target.value)}
                  className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm"
                />
              </label>
              <label className="block text-xs">
                {tr("Anything else (optional)", "ملاحظات أخرى (اختياري)", "Catatan lain (opsional)")}
                <input
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="mt-1 w-full rounded-lg border bg-background px-2 py-1 text-sm"
                />
              </label>
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  disabled={busy === "claim"}
                  onClick={() => void submitClaim()}
                  style={accent ? { backgroundColor: accent, color: "#ffffff" } : undefined}
                >
                  {busy === "claim" ? <Loader2 className="h-4 w-4 animate-spin" /> : tr("Send", "إرسال", "Kirim")}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setShowForm(false)}>
                  {tr("Cancel", "إلغاء", "Batal")}
                </Button>
              </div>
            </div>
          )}

          {claims.length > 0 && (
            <div className="space-y-1 pt-1">
              {claims.map(c => {
                const { Icon, label, cls } = claimStatusMeta(c.status, tr);
                return (
                  <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="truncate text-muted-foreground">
                      {c.amount} {currencyLabel(c.currency)} · {formatDate(c.paid_on, isAr, isId)} · {methodLabel(c.method)}
                      {c.receipt_path && (
                        <Paperclip className="ms-1 inline h-3 w-3" aria-hidden="true" />
                      )}
                    </span>
                    <span className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-medium ${cls}`}>
                      <Icon className="h-3 w-3" aria-hidden="true" />
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentSelfService;
