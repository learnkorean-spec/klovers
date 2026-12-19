import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
};

interface Props {
  /** Which calendar the request came from, shown to Re. */
  source: string;
  className?: string;
}

const SuggestTime = ({ source, className }: Props) => {
  const { language } = useLanguage();
  const isAr = language === "ar";
  const tr = (en: string, ar: string, id: string) => (isAr ? ar : language === "id" ? id : en);
  const locale = isAr ? "ar" : language === "id" ? "id" : "en";

  const [open, setOpen] = useState(false);
  const [times, setTimes] = useState<Date[] | null>(null);
  const [tz, setTz] = useState(() => Intl.DateTimeFormat().resolvedOptions().timeZone);
  const [country, setCountry] = useState(() => COUNTRIES.find(([, z]) => z === Intl.DateTimeFormat().resolvedOptions().timeZone)?.[0] ?? "");
  const [day, setDay] = useState("");
  const [picked, setPicked] = useState<string>("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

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
    void supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) return;
      setName((n) => n || session.user.user_metadata?.name || "");
      setContact((c) => c || session.user.email || "");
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

  const submit = async () => {
    setBusy(true);
    setError("");
    const { error: e } = await (supabase as any).rpc("suggest_class_time", {
      _starts_at: picked,
      _timezone: tz,
      _country: country ? new Intl.DisplayNames(["en"], { type: "region" }).of(country) : tz,
      _name: name,
      _contact: contact,
      _source: source,
      _note: note,
    });
    setBusy(false);
    if (e) {
      const known = ERRORS[e.message];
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
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto" dir={isAr ? "rtl" : "ltr"}>
          <DialogHeader>
            <DialogTitle>{tr("Suggest a time", "اقتراح موعد", "Usulkan waktu")}</DialogTitle>
            <DialogDescription>
              {tr("Pick one of the teacher's free hours. It is booked only after she confirms.", "اختر من الأوقات المتاحة للمعلمة. يتأكد الموعد بعد موافقتها.", "Pilih dari jam kosong guru. Jadwal pasti setelah dikonfirmasi.")}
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
                  <div className="space-y-1">
                    <Label htmlFor="st-day">{tr("Day", "اليوم", "Hari")}</Label>
                    <select id="st-day" className={field} value={day} onChange={(e) => { setDay(e.target.value); setPicked(""); }}>
                      <option value="">{tr("Choose a day", "اختيار اليوم", "Pilih hari")}</option>
                      {[...days].map(([k, d]) => <option key={k} value={k}>{d.label}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="st-time">{tr("Time", "الوقت", "Jam")}</Label>
                    <select
                      id="st-time"
                      className={field}
                      dir="ltr"
                      value={picked}
                      disabled={!days.get(day)}
                      onChange={(e) => setPicked(e.target.value)}
                    >
                      <option value="">
                        {days.get(day)
                          ? tr("Choose a time", "اختيار الوقت", "Pilih jam")
                          : tr("Choose a day first", "اختيار اليوم أولًا", "Pilih hari dulu")}
                      </option>
                      {(days.get(day)?.times ?? []).map((t) => (
                        <option key={t.toISOString()} value={t.toISOString()}>
                          {t.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: tz })}
                        </option>
                      ))}
                    </select>
                  </div>
                  {picked && (
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <Label htmlFor="st-name">{tr("Your name", "الاسم", "Namamu")}</Label>
                        <Input id="st-name" value={name} onChange={(e) => setName(e.target.value)} />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="st-contact">{tr("Email or WhatsApp number", "البريد الإلكتروني أو رقم واتساب", "Email atau nomor WhatsApp")}</Label>
                        <Input id="st-contact" dir="ltr" value={contact} onChange={(e) => setContact(e.target.value)} />
                      </div>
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
