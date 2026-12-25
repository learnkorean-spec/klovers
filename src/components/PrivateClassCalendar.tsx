import { de, deT } from "@/i18n/deRuntime";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/contexts/LanguageContext";
import { COUNTRIES } from "@/components/SuggestTime";

/**
 * Private-class calendar (18 Dec 2026). A visible month calendar of Re's real
 * free hours (get_free_times: her Google Calendar copy minus site classes) where
 * a private student picks up to MAX_PICKS class times at once, one per week or
 * any days they like. Each pick goes through suggest_class_time, so Re still
 * confirms every one from admin notifications and nothing is booked unseen.
 * Group classes keep their fixed times; this is for private lessons only.
 *
 * "student" (22 Dec 2026): on a private student's dashboard the picks are her
 * WEEKLY class days, one time per weekday. When Re confirms one, the admin panel
 * adds it to her weekly classes (source private_weekly).
 */

const MAX_PICKS = 4;

export type PrivateClassLanguage = "hungarian" | "english" | "arabic" | "student";

const SOURCE: Record<PrivateClassLanguage, string> = {
  hungarian: "private_hungarian",
  english: "private_english",
  arabic: "private_arabic",
  student: "private_weekly",
};

interface Props {
  language: PrivateClassLanguage;
  /** Package chosen on the enrol page, added to the note Re sees (21 Dec 2026). */
  packageNote?: string;
  accentColor?: string;
  className?: string;
  /** True where there are no group courses (English, Arabic): the calendar is the main way to start. */
  standalone?: boolean;
  /** Set on the enrol page: the picks become a booking there, not a time request. */
  onPicks?: (picks: string[], timeZone: string) => void;
  /** Times and zone chosen before signing up, put back when still free. */
  initialPicks?: string[];
  initialTimezone?: string;
}

const ERRORS: Record<string, [string, string]> = {
  time_taken: ["One of those times was just taken. Pick another.", "تم حجز أحد هذه الأوقات للتو. يرجى اختيار وقت آخر."],
  too_many: ["You already have requests waiting for a reply.", "لديك طلبات في انتظار الرد بالفعل."],
  missing_details: ["Add your name and an email or WhatsApp number.", "يرجى كتابة الاسم والبريد الإلكتروني أو رقم واتساب."],
};

const dayKey = (d: Date, tz: string) => d.toLocaleDateString("en-CA", { timeZone: tz });

const PrivateClassCalendar = ({ language, accentColor = "#0C1D2E", className, standalone = false, packageNote, onPicks, initialPicks, initialTimezone }: Props) => {
  const { language: siteLanguage } = useLanguage();
  const isAr = siteLanguage === "ar";
  const tr = (en: string, ar: string) => (isAr ? ar : de(en));
  const locale = isAr ? "ar" : "en";
  const weekly = language === "student";
  // Booking here or weekly class days: the picks repeat, one time per weekday.
  const repeats = weekly || !!onPicks;

  const [times, setTimes] = useState<Date[] | null>(null);
  const [tz, setTz] = useState(() => initialTimezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [country, setCountry] = useState(
    () => COUNTRIES.find(([, z]) => z === Intl.DateTimeFormat().resolvedOptions().timeZone)?.[0] ?? "",
  );
  const [monthOffset, setMonthOffset] = useState(0);
  const [day, setDay] = useState("");
  const [picks, setPicks] = useState<string[]>([]);
  const restored = useRef(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentCount, setSentCount] = useState(0);
  /** A signed-in student with name and contact on file is not asked again. */
  const [known, setKnown] = useState(false);

  const regionNames = useMemo(() => new Intl.DisplayNames([locale], { type: "region" }), [locale]);
  const zones = useMemo<string[]>(() => {
    const all: string[] = (Intl as any).supportedValuesOf?.("timeZone") ?? COUNTRIES.map(([, z]) => z);
    return all.includes(tz) ? all : [tz, ...all];
  }, [tz]);

  useEffect(() => { onPicks?.(picks, tz); }, [picks, tz]);

  const load = async () => {
    const { data, error: e } = await (supabase as any).rpc("get_free_times");
    if (e) console.error("get_free_times:", e.message);
    const free = ((data as string[]) || []).map((s) => new Date(s));
    setTimes(free);
    // Times chosen before signing up come back, minus any taken meanwhile.
    if (initialPicks?.length && !restored.current) {
      restored.current = true;
      const open = new Set(free.map((t) => t.getTime()));
      setPicks((p) => (p.length ? p : initialPicks.filter((x) => open.has(new Date(x).getTime())).slice(0, MAX_PICKS)));
    }
  };

  useEffect(() => {
    void load();
    void supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      let n: string = session.user.user_metadata?.name || "";
      let c: string = session.user.email || "";
      if (weekly) {
        const { data: p, error: pErr } = await (supabase as any).from("profiles").select("name")
          .eq("user_id", session.user.id).maybeSingle();
        if (pErr) console.error("[PrivateClassCalendar] profile:", pErr.message);
        n = (p?.name || n).trim();
        if (n.length >= 2 && c.length >= 5) setKnown(true);
      }
      setName((x) => x || n);
      setContact((x) => x || c);
    });
  }, []);

  /** Free hours grouped by the visitor's own calendar day. */
  const days = useMemo(() => {
    const map = new Map<string, Date[]>();
    for (const t of times ?? []) {
      const k = dayKey(t, tz);
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(t);
    }
    return map;
  }, [times, tz]);

  // Start on the first month that has a free day.
  useEffect(() => {
    const first = [...days.keys()][0];
    if (!first) return;
    const today = dayKey(new Date(), tz);
    const [fy, fm] = first.split("-").map(Number);
    const [ty, tm] = today.split("-").map(Number);
    setMonthOffset((fy - ty) * 12 + (fm - tm));
  }, [days, tz]);

  const base = useMemo(() => {
    const [y, m] = dayKey(new Date(), tz).split("-").map(Number);
    return new Date(Date.UTC(y, m - 1 + monthOffset, 1));
  }, [monthOffset, tz]);

  const monthLabel = base.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const lastMonthOffset = useMemo(() => {
    const last = [...days.keys()].pop();
    if (!last) return 0;
    const [ly, lm] = last.split("-").map(Number);
    const [ty, tm] = dayKey(new Date(), tz).split("-").map(Number);
    return (ly - ty) * 12 + (lm - tm);
  }, [days, tz]);

  const cells = useMemo(() => {
    const y = base.getUTCFullYear();
    const m = base.getUTCMonth();
    const lead = (base.getUTCDay() + 6) % 7; // Monday first
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const out: (string | null)[] = Array(lead).fill(null);
    for (let d = 1; d <= count; d++) {
      out.push(`${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`);
    }
    return out;
  }, [base]);

  const weekdayNames = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) =>
        new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }),
      ),
    [locale],
  );

  const timeLabel = (iso: string) =>
    new Date(iso).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: tz });
  const dateLabel = (iso: string) =>
    new Date(iso).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short", timeZone: tz });

  const toggle = (iso: string) => {
    setError("");
    setPicks((p) => {
      if (p.includes(iso)) return p.filter((x) => x !== iso);
      // Weekly picks: a second time on the same weekday replaces the first.
      const weekdayOf = (x: string) => new Date(x).toLocaleDateString("en-US", { weekday: "short", timeZone: tz });
      const kept = repeats ? p.filter((x) => weekdayOf(x) !== weekdayOf(iso)) : p;
      if (kept.length >= MAX_PICKS) return p;
      return [...kept, iso].sort();
    });
  };

  const submit = async () => {
    setBusy(true);
    setError("");
    const countryName = country ? new Intl.DisplayNames(["en"], { type: "region" }).of(country) : tz;
    const left: string[] = [];
    let ok = 0;
    let firstError = "";
    for (const iso of picks) {
      const { error: e } = await (supabase as any).rpc("suggest_class_time", {
        _starts_at: iso,
        _timezone: tz,
        _country: countryName,
        _name: name,
        _contact: contact,
        _source: SOURCE[language],
        _note: packageNote ? [packageNote, note].filter((x) => x && x.trim()).join("\n") : note,
      });
      if (e) {
        left.push(iso);
        if (!firstError) firstError = e.message;
      } else {
        ok += 1;
      }
    }
    setBusy(false);
    if (ok > 0) setSentCount(ok);
    setPicks(left);
    if (left.length) {
      const known = ERRORS[firstError];
      setError(known ? tr(...known) : tr("Couldn't send some times. Try again.", "تعذر إرسال بعض الأوقات. حاول مرة أخرى."));
      if (firstError === "time_taken") void load();
    }
  };

  const field =
    "h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
  const dayTimes = days.get(day) ?? [];

  return (
    <div className={className} dir={isAr ? "rtl" : "ltr"}>
      <div className="rounded-xl border bg-background p-5 sm:p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-foreground">
          <CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true" />
          {repeats
            ? tr("Book your weekly class days", "احجز أيام حصصك الأسبوعية")
            : tr("Private lessons: choose from the calendar", "الحصص الخاصة: اختر من التقويم")}
        </h3>
        <p className="mt-1 text-sm text-foreground/70">
          {repeats
            ? tr(
                "Choose one day or more (up to 4 a week). Each one repeats weekly after the teacher confirms it.",
                "اختر يومًا أو أكثر (حتى 4 أيام في الأسبوع). يتكرر كل موعد أسبوعيًا بعد تأكيد المعلمة.",
              )
            : standalone
            ? tr(
                "Choose your own lesson times from the teacher's free hours, shown in your time zone. The teacher confirms every time with you.",
                "اختر مواعيد حصصك من ساعات المعلمة المتاحة بتوقيت بلدك. تؤكد لك المعلمة كل موعد.",
              )
            : tr(
                "None of the class times suit you? Choose your own private lesson times from the teacher's free hours, shown in your time zone. The teacher confirms every time with you.",
                "لا يناسبك أي موعد من مواعيد الدورات؟ اختر مواعيد حصصك الخاصة من ساعات المعلمة المتاحة بتوقيت بلدك. تؤكد لك المعلمة كل موعد.",
              )}
        </p>

        {sentCount > 0 && picks.length === 0 ? (
          <p role="status" className="mt-5 flex items-start gap-2 text-sm font-medium text-foreground">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {tr(
              deT`Sent ${sentCount} time${sentCount > 1 ? "s" : ""}. You'll get a message once each one is confirmed.`,
              `تم إرسال ${sentCount} من المواعيد. ستصلك رسالة عند تأكيد كل موعد.`,
            )}
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="pc-country">{tr("Country", "البلد")}</Label>
                <select
                  id="pc-country"
                  className={field}
                  value={country}
                  onChange={(e) => {
                    setCountry(e.target.value);
                    const z = COUNTRIES.find(([c]) => c === e.target.value)?.[1];
                    if (z) { setTz(z); setDay(""); setPicks([]); }
                  }}
                >
                  <option value="">{tr("Other", "بلد آخر")}</option>
                  {COUNTRIES.map(([c]) => <option key={c} value={c}>{regionNames.of(c)}</option>)}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="pc-tz">{tr("Time zone", "المنطقة الزمنية")}</Label>
                <select
                  id="pc-tz"
                  className={field}
                  dir="ltr"
                  value={tz}
                  onChange={(e) => { setTz(e.target.value); setDay(""); setPicks([]); }}
                >
                  {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
                </select>
              </div>
            </div>

            {times === null ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />{tr("Loading free times…", "جارٍ تحميل الأوقات المتاحة…")}
              </p>
            ) : days.size === 0 ? (
              <p className="text-sm text-muted-foreground">
                {tr("No free times to show right now. Message us on WhatsApp.", "لا توجد أوقات متاحة للعرض حاليًا. يمكن مراسلتنا على واتساب.")}
              </p>
            ) : (
              <>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <Button type="button" variant="ghost" size="icon" aria-label={tr("Previous month", "الشهر السابق")} disabled={monthOffset <= 0} onClick={() => setMonthOffset((o) => o - 1)}>
                      {isAr ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
                    </Button>
                    <span className="text-sm font-semibold text-foreground">{monthLabel}</span>
                    <Button type="button" variant="ghost" size="icon" aria-label={tr("Next month", "الشهر التالي")} disabled={monthOffset >= lastMonthOffset} onClick={() => setMonthOffset((o) => o + 1)}>
                      {isAr ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                    </Button>
                  </div>
                  <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
                    {weekdayNames.map((w) => <span key={w}>{w}</span>)}
                  </div>
                  <div className="mt-1 grid grid-cols-7 gap-1">
                    {cells.map((k, i) => {
                      if (!k) return <span key={`b${i}`} />;
                      const has = days.has(k);
                      const chosen = picks.some((p) => dayKey(new Date(p), tz) === k);
                      const active = day === k;
                      return (
                        <button
                          key={k}
                          type="button"
                          disabled={!has}
                          aria-pressed={active}
                          aria-label={k}
                          onClick={() => setDay(k)}
                          className="relative flex h-11 items-center justify-center rounded-md text-sm disabled:cursor-not-allowed disabled:text-muted-foreground/40 enabled:border enabled:hover:bg-muted"
                          style={active ? { backgroundColor: accentColor, color: "#fff", borderColor: accentColor } : undefined}
                        >
                          {Number(k.slice(8))}
                          {chosen && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: active ? "#fff" : accentColor }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {dayTimes.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {dayTimes.map((t) => {
                      const iso = t.toISOString();
                      const on = picks.includes(iso);
                      const full = !on && picks.length >= MAX_PICKS;
                      return (
                        <Button
                          key={iso}
                          type="button"
                          variant="outline"
                          aria-pressed={on}
                          disabled={full}
                          className="min-h-11"
                          style={on ? { backgroundColor: accentColor, color: "#fff", borderColor: accentColor } : undefined}
                          onClick={() => toggle(iso)}
                        >
                          {timeLabel(iso)}
                        </Button>
                      );
                    })}
                  </div>
                )}

                {picks.length >= MAX_PICKS && (
                  <p className="text-sm text-foreground/70">
                    {tr("That is enough for now. Remove one to add another.", "هذا يكفي الآن. احذف موعدًا لإضافة آخر.")}
                  </p>
                )}
                {picks.length > 0 && (
                  <div className="space-y-3">
                    <ul className="flex flex-wrap gap-2" aria-label={tr("Your chosen times", "المواعيد التي اخترتها")}>
                      {picks.map((p) => (
                        <li key={p} className="flex items-center gap-1 rounded-full border px-3 py-1 text-sm">
                          <span>{dateLabel(p)}, {timeLabel(p)}</span>
                          <button type="button" aria-label={tr("Remove", "حذف")} onClick={() => toggle(p)} className="p-1">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                    {!onPicks && (<>
                    {!known && (<>
                    <div className="space-y-1">
                      <Label htmlFor="pc-name">{tr("Your name", "الاسم")}</Label>
                      <Input id="pc-name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pc-contact">{tr("Email or WhatsApp number", "البريد الإلكتروني أو رقم واتساب")}</Label>
                      <Input id="pc-contact" dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} />
                    </div>
                    </>)}
                    <div className="space-y-1">
                      <Label htmlFor="pc-note">{tr("Note (optional)", "ملاحظة (اختياري)")}</Label>
                      <Textarea id="pc-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
                    </div>
                    <Button
                      type="button"
                      className="w-full min-h-11 text-white"
                      style={{ backgroundColor: accentColor }}
                      disabled={busy}
                      onClick={submit}
                    >
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : tr(deT`Send ${picks.length} time${picks.length > 1 ? "s" : ""}`, `إرسال ${picks.length} من المواعيد`)}
                    </Button>
                    </>)}
                  </div>
                )}
              </>
            )}
            {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default PrivateClassCalendar;
