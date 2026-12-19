import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Loader2, Moon, Sun, X } from "lucide-react";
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
 */

// Silent spam guard (each pick notifies Re). Only mentioned to the visitor when reached.
const MAX_PICKS = 4;

export type PrivateClassLanguage = "hungarian" | "english" | "arabic";

const SOURCE: Record<PrivateClassLanguage, string> = {
  hungarian: "private_hungarian",
  english: "private_english",
  arabic: "private_arabic",
};

interface Props {
  language: PrivateClassLanguage;
  accentColor?: string;
  className?: string;
}

const ERRORS: Record<string, [string, string]> = {
  time_taken: ["One of those times was just taken. Pick another.", "تم حجز أحد هذه الأوقات للتو. يرجى اختيار وقت آخر."],
  too_many: ["You already have requests waiting for a reply.", "لديك طلبات في انتظار الرد بالفعل."],
  missing_details: ["Add your name and an email or WhatsApp number.", "يرجى كتابة الاسم والبريد الإلكتروني أو رقم واتساب."],
};

const dayKey = (d: Date, tz: string) => d.toLocaleDateString("en-CA", { timeZone: tz });

const PrivateClassCalendar = ({ language, accentColor = "#0C1D2E", className }: Props) => {
  const { language: siteLanguage } = useLanguage();
  const isAr = siteLanguage === "ar";
  const tr = (en: string, ar: string) => (isAr ? ar : en);
  const locale = isAr ? "ar" : "en";

  const [times, setTimes] = useState<Date[] | null>(null);
  const [tz, setTz] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [country, setCountry] = useState(
    () => COUNTRIES.find(([, z]) => z === Intl.DateTimeFormat().resolvedOptions().timeZone)?.[0] ?? "",
  );
  const [monthOffset, setMonthOffset] = useState(0);
  const [day, setDay] = useState("");
  const [picks, setPicks] = useState<string[]>([]);
  /** 19 Dec 2026 (Re): offer two options first, one morning and one night; the full calendar is the fallback. */
  const [mode, setMode] = useState<"quick" | "calendar">("quick");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentCount, setSentCount] = useState(0);

  const regionNames = useMemo(() => new Intl.DisplayNames([locale], { type: "region" }), [locale]);
  const zones = useMemo<string[]>(() => {
    const all: string[] = (Intl as any).supportedValuesOf?.("timeZone") ?? COUNTRIES.map(([, z]) => z);
    return all.includes(tz) ? all : [tz, ...all];
  }, [tz]);

  const load = async () => {
    const { data, error: e } = await (supabase as any).rpc("get_free_times");
    if (e) console.error("get_free_times:", e.message);
    setTimes(((data as string[]) || []).map((s) => new Date(s)));
  };

  useEffect(() => {
    void load();
    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      setName((n) => n || session.user.user_metadata?.name || "");
      setContact((c) => c || session.user.email || "");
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

  /**
   * The two weekly slots Re opened (19 Dec 2026): Wednesday 11:00 Cairo (morning) and
   * Tuesday 18:00 Cairo (evening). Each card is the next such hour that is still free
   * in her calendar, shown in the visitor's own time zone.
   */
  const quick = useMemo(() => {
    const cairoParts = (d: Date) => {
      const f = new Intl.DateTimeFormat("en-US", { timeZone: "Africa/Cairo", weekday: "short", hour: "numeric", hourCycle: "h23", minute: "numeric" }).formatToParts(d);
      const get = (t: string) => f.find((x) => x.type === t)?.value ?? "";
      return { wd: get("weekday"), h: Number(get("hour")), m: Number(get("minute")) };
    };
    const sorted = [...(times ?? [])].sort((a, b) => a.getTime() - b.getTime());
    const find = (wd: string, h: number) =>
      sorted.find((t) => { const c = cairoParts(t); return c.wd === wd && c.h === h && c.m === 0; })?.toISOString();
    return { morning: find("Wed", 11), night: find("Tue", 18) };
  }, [times]);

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
      if (p.length >= MAX_PICKS) return p;
      return [...p, iso].sort();
    });
  };

  const selectQuick = (iso: string) => {
    setError("");
    setPicks([iso]);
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
        _note: note,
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
          {tr("Private lessons: choose your own times", "الحصص الخاصة: اختر مواعيدك بنفسك")}
        </h3>
        <p className="mt-1 text-sm text-foreground/70">
          {tr(
            "Choose the time that suits you, in your time zone. The teacher confirms every time with you. Group classes run at fixed times.",
            "اختر الموعد المناسب لك بتوقيت بلدك. تؤكد لك المعلمة كل موعد. الحصص الجماعية لها مواعيد ثابتة.",
          )}
        </p>

        {sentCount > 0 && picks.length === 0 ? (
          <p role="status" className="mt-5 flex items-start gap-2 text-sm font-medium text-foreground">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            {tr(
              `Sent ${sentCount} time${sentCount > 1 ? "s" : ""}. You'll get a message once each one is confirmed.`,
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
                {mode === "quick" ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {([
                        { key: "morning", iso: quick.morning, label: tr("Morning", "صباحًا"), Icon: Sun },
                        { key: "night", iso: quick.night, label: tr("Evening", "مساءً"), Icon: Moon },
                      ] as const).filter((o) => o.iso).map(({ key, iso, label, Icon }) => {
                        const on = picks.length === 1 && picks[0] === iso;
                        return (
                          <button
                            key={key}
                            type="button"
                            aria-pressed={on}
                            onClick={() => selectQuick(iso as string)}
                            className="flex min-h-20 items-center gap-3 rounded-xl border-2 p-4 text-start transition hover:bg-muted"
                            style={on ? { backgroundColor: accentColor, color: "#fff", borderColor: accentColor } : undefined}
                          >
                            <Icon className="h-6 w-6 shrink-0" aria-hidden="true" />
                            <span>
                              <span className="block text-sm font-bold">{label}</span>
                              <span className="block text-sm">{dateLabel(iso as string)}, {timeLabel(iso as string)}</span>
                              <span className="block text-xs opacity-75">
                                {tr("Cairo time: ", "بتوقيت القاهرة: ")}
                                {new Date(iso as string).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: "Africa/Cairo" })}
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    <Button type="button" variant="outline" className="w-full min-h-11 font-semibold" onClick={() => { setPicks([]); setMode("calendar"); }}>
                      <CalendarDays className="me-2 h-4 w-4" aria-hidden="true" />
                      {tr("None of these suit me? Choose from the calendar", "لا يناسبني أي منهما؟ اختر من التقويم")}
                    </Button>
                  </div>
                ) : (
                  <>
                    <button type="button" className="text-sm font-semibold underline text-foreground/80" onClick={() => { setPicks([]); setMode("quick"); }}>
                      {tr("Back to the morning and night options", "العودة إلى خياري الصباح والمساء")}
                    </button>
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

                  </>
                )}

                {picks.length >= MAX_PICKS && mode === "calendar" && (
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
                    <div className="space-y-1">
                      <Label htmlFor="pc-name">{tr("Your name", "الاسم")}</Label>
                      <Input id="pc-name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pc-contact">{tr("Email or WhatsApp number", "البريد الإلكتروني أو رقم واتساب")}</Label>
                      <Input id="pc-contact" dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} />
                    </div>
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
                      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : tr(`Send ${picks.length} time${picks.length > 1 ? "s" : ""}`, `إرسال ${picks.length} من المواعيد`)}
                    </Button>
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
