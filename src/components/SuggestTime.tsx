import { de } from "@/i18n/deRuntime";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { ar as arLocale, de as deLocale, id as idLocale, enUS, zhCN } from "date-fns/locale";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CalendarPlus, CheckCircle2, Loader2 } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";

/** Countries students actually come from, each with its usual time zone. */
export const COUNTRIES: [string, string][] = [
  ["EG", "Africa/Cairo"], ["SA", "Asia/Riyadh"], ["AE", "Asia/Dubai"], ["KW", "Asia/Kuwait"],
  ["QA", "Asia/Qatar"], ["BH", "Asia/Bahrain"], ["OM", "Asia/Muscat"], ["JO", "Asia/Amman"],
  ["LB", "Asia/Beirut"], ["PS", "Asia/Hebron"], ["SY", "Asia/Damascus"], ["IQ", "Asia/Baghdad"],
  ["YE", "Asia/Aden"], ["SD", "Africa/Khartoum"], ["LY", "Africa/Tripoli"], ["TN", "Africa/Tunis"],
  ["DZ", "Africa/Algiers"], ["MA", "Africa/Casablanca"], ["TR", "Europe/Istanbul"], ["MY", "Asia/Kuala_Lumpur"],
  ["ID", "Asia/Jakarta"], ["SG", "Asia/Singapore"], ["KR", "Asia/Seoul"], ["HU", "Europe/Budapest"],
  ["GB", "Europe/London"], ["DE", "Europe/Berlin"], ["FR", "Europe/Paris"], ["US", "America/New_York"],
  ["CA", "America/Toronto"], ["AU", "Australia/Sydney"],
];

const ERRORS: Record<string, [string, string, string]> = {
  time_taken: ["That time was just taken. Pick another.", "تم حجز هذا الوقت للتو. يمكن اختيار وقت آخر.", "Waktu itu baru saja terisi. Pilih yang lain."],
  too_many: ["You already have requests waiting for a reply.", "لديك طلبات في انتظار الرد بالفعل.", "Kamu sudah punya permintaan yang menunggu jawaban."],
  missing_details: ["Add your name and an email or WhatsApp number.", "يرجى كتابة الاسم والبريد الإلكتروني أو رقم واتساب.", "Isi nama dan email atau nomor WhatsApp."],
  suggested_class_open: ["A student-suggested class is already forming. Please join one of the classes above.", "توجد بالفعل حصة مقترحة من طالب قيد التكوين. يمكنك الانضمام لإحدى الحصص أعلاه.", "Sudah ada kelas usulan siswa yang sedang dibentuk. Silakan gabung salah satu kelas di atas."],
};

interface Props {
  /** Which calendar the request came from, shown to Re. */
  source: string;
  className?: string;
  /** Replaces the dialog's first line (e.g. for group classes). */
  description?: string;
  /** The package she already chose on this page, so it is never asked again. */
  plan?: Record<string, unknown> | null;
}

const SuggestTime = ({ source, className, description, plan }: Props) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const tr = (en: string, ar: string, id: string) => (isAr ? ar : language === "id" ? id : de(en));
  const locale = isAr ? "ar" : language === "id" ? "id" : "en";

  const [open, setOpen] = useState(false);
  const [times, setTimes] = useState<Date[] | null>(null);
  const [tz, setTz] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [country, setCountry] = useState(() => COUNTRIES.find(([, z]) => z === Intl.DateTimeFormat().resolvedOptions().timeZone)?.[0] ?? "");
  const [day, setDay] = useState("");
  const [picked, setPicked] = useState<string>("");
  const [month, setMonth] = useState<Date>(() => new Date());
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  /** Signed in with a name and contact on file: show them instead of asking again. */
  const [known, setKnown] = useState(false);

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
    if (!open) return;
    setSent(false);
    setError("");
    void load();
    void supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) return;
      const { data: p, error: pErr } = await (supabase as any).from("profiles").select("name, email, phone")
        .eq("user_id", session.user.id).maybeSingle(); if (pErr) console.error("[SuggestTime] p:", pErr);
      const n = (p?.name || session.user.user_metadata?.name || "").trim();
      const c = (p?.phone || p?.email || session.user.email || "").trim();
      setName((x) => x || n);
      setContact((x) => x || c);
      if (n.length >= 2 && c.length >= 5) setKnown(true);
    });
  }, [open]);

  const days = useMemo(() => {
    const map = new Map<string, { label: string; times: Date[] }>();
    for (const t of times ?? []) {
      const key = t.toLocaleDateString("en-CA", { timeZone: tz });
      if (!map.has(key)) map.set(key, { label: t.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", timeZone: tz }), times: [] });
      map.get(key)!.times.push(t);
    }
    return map;
  }, [times, tz, locale]);

  const dayPickerLocale = isAr ? arLocale : language === "id" ? idLocale : language === "de" ? deLocale : language === "zh" ? zhCN : enUS;
  const dayDate = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
  const selectedDate = day ? dayDate(day) : undefined;
  const sortedKeys = useMemo(() => [...days.keys()].sort(), [days]);
  const firstDate = sortedKeys.length ? dayDate(sortedKeys[0]) : undefined;
  const lastDate = sortedKeys.length ? dayDate(sortedKeys[sortedKeys.length - 1]) : undefined;
  useEffect(() => { if (firstDate) setMonth(firstDate); }, [firstDate?.getTime()]);

  const submit = async () => {
    setBusy(true);
    setError("");
    const { data: madeId, error: e } = await (supabase as any).rpc("suggest_class_time", {
      _starts_at: picked,
      _timezone: tz,
      _country: country ? new Intl.DisplayNames(["en"], { type: "region" }).of(country) : tz,
      _name: name,
      _contact: contact,
      _source: source,
      _note: note,
    });
    if (!e && madeId && plan) {
      const { error: planError } = await (supabase as any).rpc("attach_suggestion_plan", { _id: madeId, _plan: plan });
      if (planError) console.error("attach_suggestion_plan:", planError.message);
    }
    setBusy(false);
    if (e) {
      const known = ERRORS[Object.keys(ERRORS).find((k) => e.message?.includes(k)) ?? ""];
      setError(known ? tr(...known) : tr("Couldn't send. Try again.", "تعذر الإرسال. حاول مرة أخرى.", "Gagal mengirim. Coba lagi."));
      if (e.message === "time_taken") { setPicked(""); void load(); }
      return;
    }
    setSent(true);
    setPicked("");
  };

  const field = "h-11 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className={className} dir={isAr ? "rtl" : "ltr"}>
      <Button type="button" variant="outline" className="w-full min-h-11 h-auto whitespace-normal" onClick={() => setOpen(true)}>
        <CalendarPlus className="h-4 w-4 me-1.5 shrink-0" aria-hidden="true" />
        {tr("None of these times suit me: suggest a time", "لا يناسبني أي موعد: أقترح وقتًا", "Tidak ada yang cocok: usulkan waktu")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto" dir={isAr ? "rtl" : "ltr"}>
          <DialogHeader>
            <DialogTitle>{tr("Suggest a time", "اقتراح موعد", "Usulkan waktu")}</DialogTitle>
            <DialogDescription>
              {description ?? tr("Pick one of the teacher's free hours. It is booked only after she confirms.", "اختر من الأوقات المتاحة للمعلمة. يتأكد الموعد بعد موافقتها.", "Pilih dari jam kosong guru. Jadwal pasti setelah dikonfirmasi.")}
            </DialogDescription>
          </DialogHeader>
          {sent ? (
            <p role="status" className="flex items-center gap-2 py-4 text-sm font-medium text-foreground">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              {tr("Sent. You'll get a message once it's confirmed.", "تم الإرسال. ستصلك رسالة عند تأكيد الموعد.", "Terkirim. Kamu akan dikabari setelah dikonfirmasi.")}
            </p>
          ) : (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label htmlFor="st-country">{tr("Country", "البلد", "Negara")}</Label>
                  <select id="st-country" className={field} value={country} onChange={(e) => {
                    setCountry(e.target.value);
                    const z = COUNTRIES.find(([c]) => c === e.target.value)?.[1];
                    if (z) { setTz(z); setDay(""); setPicked(""); }
                  }}>
                    <option value="">{tr("Other", "بلد آخر", "Lainnya")}</option>
                    {COUNTRIES.map(([c]) => <option key={c} value={c}>{regionNames.of(c)}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="st-tz">{tr("Time zone", "المنطقة الزمنية", "Zona waktu")}</Label>
                  <select id="st-tz" className={field} dir="ltr" value={tz} onChange={(e) => { setTz(e.target.value); setDay(""); setPicked(""); }}>
                    {zones.map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
                  </select>
                </div>
              </div>
              {times === null ? (
                <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" />{tr("Loading free times…", "جارٍ تحميل الأوقات المتاحة…", "Memuat waktu kosong…")}</p>
              ) : days.size === 0 ? (
                <p className="text-sm text-muted-foreground">{tr("No free times to show right now. Message us on WhatsApp.", "لا توجد أوقات متاحة للعرض حاليًا. يمكن مراسلتنا على واتساب.", "Belum ada waktu kosong. Hubungi kami lewat WhatsApp.")}</p>
              ) : (
                <>
                  <div className="grid gap-3 sm:grid-cols-[auto_1fr]">
                    <div className="mx-auto rounded-md border border-input" dir="ltr">
                      <Calendar
                        mode="single"
                        locale={dayPickerLocale}
                        month={month}
                        onMonthChange={setMonth}
                        selected={selectedDate}
                        onSelect={(d) => {
                          if (!d) return;
                          setDay(format(d, "yyyy-MM-dd"));
                          setPicked("");
                        }}
                        fromDate={firstDate}
                        toDate={lastDate}
                        disabled={(d) => !days.has(format(d, "yyyy-MM-dd"))}
                        modifiers={{ free: (d) => days.has(format(d, "yyyy-MM-dd")) }}
                        modifiersClassNames={{ free: "font-semibold underline decoration-primary decoration-2 underline-offset-4" }}
                        showOutsideDays={false}
                      />
                    </div>
                    <div className="space-y-2" aria-live="polite">
                      <p className="text-sm font-medium text-foreground">
                        {days.get(day)
                          ? days.get(day)!.label
                          : tr("Pick a day to see the free times", "اختيار يوم لعرض الأوقات المتاحة", "Pilih hari untuk melihat jam kosong")}
                      </p>
                      {days.get(day) && (
                        <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pe-1" dir="ltr">
                          {days.get(day)!.times.map((t) => {
                            const iso = t.toISOString();
                            return (
                              <Button key={iso} type="button" variant={picked === iso ? "default" : "outline"} aria-pressed={picked === iso} className="min-h-11" onClick={() => setPicked(iso)}>
                                {t.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: tz })}
                              </Button>
                            );
                          })}
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground" dir="ltr">{tz.replace(/_/g, " ")}</p>
                    </div>
                  </div>
                  {picked && (
                    <div className="space-y-3">
                      {known ? (
                        <div className="flex items-center justify-between gap-3 rounded-md border border-input bg-muted/40 p-3 text-sm">
                          <div>
                            <p className="font-medium">{tr("Sending as", "الإرسال باسم", "Dikirim sebagai")} {name}</p>
                            <p className="text-xs text-muted-foreground" dir="ltr">{contact}</p>
                          </div>
                          <button type="button" className="text-xs underline" onClick={() => setKnown(false)}>{tr("Change", "تعديل", "Ubah")}</button>
                        </div>
                      ) : (
                        <>
                      <div className="space-y-1">
                        <Label htmlFor="st-name">{tr("Your name", "الاسم", "Namamu")}</Label>
                        <Input id="st-name" value={name} onChange={(e) => setName(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="st-contact">{tr("Email or WhatsApp number", "البريد الإلكتروني أو رقم واتساب", "Email atau nomor WhatsApp")}</Label>
                        <Input id="st-contact" dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} />
                      </div>
                        </>
                      )}
                      <div className="space-y-1">
                        <Label htmlFor="st-note">{tr("Note (optional)", "ملاحظة (اختياري)", "Catatan (opsional)")}</Label>
                        <Textarea id="st-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
                      </div>
                      <Button type="button" className="w-full min-h-11" disabled={busy} onClick={submit}>
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : tr("Send request", "إرسال الطلب", "Kirim permintaan")}
                      </Button>
                    </div>
                  )}
                </>
              )}
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SuggestTime;
