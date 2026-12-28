import { deT } from "@/i18n/deRuntime";
import { COUNTRY_AR, priceCountryFromTimezone } from "@/lib/priceCountry";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ARABIC_LEVELS, ARABIC_TRACKS, ENGLISH_LEVELS, type ArabicTrack } from "@/lib/courseLevels";
import { normalizeCountry, tierCountries, type TierKey } from "@/lib/stripePrices";
import { localPriceText } from "@/lib/localPrice";
import { packagePrice } from "@/lib/coursePackages";
import SuggestTime from "@/components/SuggestTime";

/**
 * Buda group classes, the same idea as the Korean groups (Re, 19 Dec 2026):
 * the student picks a weekly class and reserves a seat for free. The one-tap
 * Telegram link shown right after lets the bot reach her. When 3 seats are
 * taken the bot asks all of them to pay; Re confirms payments and
 * makes the group live; the class link then arrives on Telegram. Max 8.
 *
 * If neither regular class suits, the student suggests a time from Re's free
 * hours. Once Re confirms, it becomes a third class ("suggested", seat 1 is
 * theirs) shown to everyone for 14 days. Only one suggested class is open at a
 * time, and the class closest to starting is listed first (hu_group_overview).
 */

type Slot = {
  id: string; name: string; day_of_week: number; start_time: string; timezone: string;
  duration_min: number; capacity: number; min_to_run: number; status: string; taken: number;
  kind?: "core" | "suggested"; expires_at?: string | null;
  level?: string | null; track?: string | null;
};

const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_AR = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
const BOT = "learnkoreanwithkloversbot";
const TIERS: TierKey[] = ["local", "regional", "global"];
const COUNTRIES = TIERS.flatMap((t) => tierCountries[t]).sort((a, b) => a.localeCompare(b));

/** Offset (ms) of a time zone from UTC at a given instant. */
function tzOffsetMs(at: number, tz: string): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).formatToParts(new Date(at)).map((x) => [x.type, x.value]),
  );
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - at;
}

/** The next time this weekly class starts, as an instant. */
export function nextOccurrence(tz: string, dow: number, hhmm: string, from = new Date()): Date {
  const [h, m] = hhmm.split(":").map(Number);
  for (let d = 0; d < 8; d++) {
    const probe = new Date(from.getTime() + d * 86_400_000);
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" })
        .formatToParts(probe).map((x) => [x.type, x.value]),
    );
    const day = new Date(Date.UTC(+p.year, +p.month - 1, +p.day));
    if (day.getUTCDay() !== dow) continue;
    const guess = Date.UTC(+p.year, +p.month - 1, +p.day, h, m);
    let at = guess - tzOffsetMs(guess, tz);
    at = guess - tzOffsetMs(at, tz);
    if (at > from.getTime()) return new Date(at);
  }
  return new Date(from.getTime() + 7 * 86_400_000);
}

const ERRORS: Record<string, [string, string]> = {
  class_full: ["This class is full. Please pick the other one.", "هذه الحصة اكتملت. اختر الحصة الأخرى."],
  already_reserved: ["You already have a seat in this class.", "لديك مقعد بالفعل في هذه الحصة."],
  too_many: ["Too many requests today. Please try again tomorrow.", "طلبات كثيرة اليوم. حاول مرة أخرى غدًا."],
  missing_details: ["Please enter your name and a WhatsApp number or email.", "أدخل اسمك ورقم واتساب أو بريدك."],
};

type Tr = (en: string, ar: string) => string;

/** Course this picker books (Re, 21 Dec 2026: same group system for Hungarian, English and Arabic). */
export type GroupCourse = "hungarian" | "english" | "arabic";

/** Level and track label of a class (English and Arabic, 22 Dec 2026). */
function levelLabel(course: GroupCourse, s: Slot, tr: Tr): string | null {
  if (course === "hungarian" || !s.level) return null;
  if (course === "english") {
    const l = ENGLISH_LEVELS.find((x) => x.key === s.level);
    return l ? `${tr(l.name.en, l.name.ar)} (${l.cefr})` : null;
  }
  const track = (s.track ?? "fusha") as ArabicTrack;
  const t = ARABIC_TRACKS.find((x) => x.key === track);
  const l = ARABIC_LEVELS[track].find((x) => x.key === s.level);
  return t && l ? `${tr(t.name.en, t.name.ar)} · ${tr(l.name.en, l.name.ar)} (${l.cefr})` : null;
}

const HungarianGroupPicker = ({ tr, accentColor, course = "hungarian", packageLabel, packageLocal, level, track, initialCountry }: {
  tr: Tr; accentColor: string; course?: GroupCourse; packageLabel?: string;
  /** The package price in the student's currency, shown next to the label. The label itself stays in USD. */
  packageLocal?: string | null;
  /** Show only this level (and Arabic track); chosen on the enrol page. */
  level?: string; track?: string;
  /** Country already chosen on the enrol page, so the student does not pick it twice. */
  initialCountry?: string;
}) => {
  const isAr = tr("en", "ar") === "ar";
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [chosen, setChosen] = useState<Slot | null>(null);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [country, setCountry] = useState(() => {
    if (initialCountry) return initialCountry;
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch { /* none */ }
    return normalizeCountry("", tz) || priceCountryFromTimezone(tz) || "";
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const userTz = useMemo(() => {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; }
  }, []);

  // Signed-in students are not asked again for what the site already knows.
  const [me, setMe] = useState<{ name: string; contact: string } | null>(null);
  const [editMe, setEditMe] = useState(false);
  useEffect(() => {
    void supabase.auth.getSession().then(async ({ data }) => {
      const user = data?.session?.user;
      if (!user) return;
      const { data: p, error: pErr } = await (supabase as any).from("profiles").select("name, email, phone, country")
        .eq("user_id", user.id).maybeSingle(); if (pErr) console.error("[HungarianGroupPicker] p:", pErr);
      const n = (p?.name || user.user_metadata?.name || user.user_metadata?.full_name || "").trim();
      const c = (p?.phone || p?.email || user.email || "").trim();
      if (n) setName(n);
      if (c) setContact(c);
      if (p?.country && COUNTRIES.includes(p.country)) setCountry(p.country);
      if (n.length >= 2 && c.length >= 5) setMe({ name: n, contact: c });
    });
  }, []);

  const load = () => {
    void (supabase as any).rpc("hu_group_overview", { _language: course }).then(({ data }: any) =>
      setSlots(((data ?? []) as Slot[]).filter((x) => (!level || x.level === level) && (!track || x.track === track))));
  };
  useEffect(load, [course, level, track]);

  const priceLabel = (): string | null => {
    // A package chosen on the enrol page (e.g. "$108 · 3 months (12 classes)") wins.
    if (packageLabel) return packageLabel;
    if (!country) return null;
    const p = packagePrice(course, "group", 1, country);
    return p ? (p.currency === "EGP" ? `${p.amount.toLocaleString("en-US")} EGP` : `$${p.amount}`) : null;
  };

  const localText = (): string | null => {
    if (packageLabel) return packageLocal ?? null;
    const p = country ? packagePrice(course, "group", 1, country) : null;
    return p ? localPriceText(p, country, isAr) : null;
  };

  const when = (s: Slot) => {
    const at = nextOccurrence(s.timezone, s.day_of_week, s.start_time);
    const locale = isAr ? "ar-EG-u-nu-latn" : "en-GB";
    const cairo = at.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit", timeZone: s.timezone });
    const mine = new Intl.DateTimeFormat(locale, { weekday: "long", hour: "numeric", minute: "2-digit", timeZone: userTz }).format(at);
    return { cairo, mine, differs: userTz !== s.timezone };
  };

  const reserve = async () => {
    if (!chosen) return;
    setBusy(true); setError("");
    const { data, error: err } = await (supabase as any).rpc("hu_reserve_seat", {
      _slot: chosen.id, _name: name, _contact: contact, _country: country, _timezone: userTz, _price_label: priceLabel(),
    });
    setBusy(false);
    if (err) {
      const key = Object.keys(ERRORS).find((k) => err.message?.includes(k));
      setError(key ? tr(...ERRORS[key]) : tr("Something went wrong. Please try again.", "حدث خطأ. حاول مرة أخرى."));
      return;
    }
    setCode(String(data));
    load();
  };

  const close = () => { setChosen(null); setCode(""); setError(""); };
  if (slots === null) return (
    <p className="mb-10 text-center text-sm text-foreground/60">{tr("Loading the class times…", "جارٍ تحميل مواعيد الحصص…")}</p>
  );
  if (slots.length === 0) return null;
  const suggestedOpen = slots.some((s) => s.kind === "suggested" && s.status === "forming");
  const almost = (s: Slot) => s.status === "forming" && s.taken > 0 && s.taken < s.min_to_run;

  return (
    <div className="mb-10" id="group-classes">
      <h3 className="text-xl font-semibold text-center" style={{ color: accentColor }}>
        {tr("Join a group class", "انضم إلى حصة جماعية")}
      </h3>
      <p className="mt-2 text-center text-sm text-foreground/70">
        {tr(
          "Pick a weekly class and save your seat for free. When 3 students have joined, we ask everyone to pay and the group starts.",
          "اختر حصة أسبوعية واحجز مقعدك مجانًا. عند انضمام ٣ طلاب نطلب من الجميع الدفع وتبدأ المجموعة.",
        )}
      </p>
      <div className={`mt-5 grid gap-3 sm:grid-cols-2 ${slots.length >= 3 ? "lg:grid-cols-3" : ""}`}>
        {slots.map((s, i) => {
          const w = when(s);
          const full = s.taken >= s.capacity;
          const daysLeft = s.expires_at ? Math.max(1, Math.ceil((new Date(s.expires_at).getTime() - Date.now()) / 86_400_000)) : null;
          return (
            <div key={s.id} className="rounded-xl border bg-background p-4" style={{ borderColor: i === 0 && almost(s) ? accentColor : undefined, borderWidth: i === 0 && almost(s) ? 2 : 1 }}>
              {i === 0 && almost(s) && (
                <p className="mb-1 text-xs font-semibold" style={{ color: accentColor }}>
                  {tr(deT`Only ${s.min_to_run - s.taken} more needed to start`, `ينقصها ${s.min_to_run - s.taken} فقط لتبدأ`)}
                </p>
              )}
              {s.kind === "suggested" && s.status === "forming" && (
                <p className="mb-1 text-xs text-foreground/70">
                  {tr(deT`New time suggested by a student. Open for ${daysLeft} more days.`, `موعد جديد اقترحه طالب. متاح ${daysLeft} أيام أخرى.`)}
                </p>
              )}
              {!level && levelLabel(course, s, tr) && (
                <p className="mb-1 text-xs font-semibold text-foreground/80">{levelLabel(course, s, tr)}</p>
              )}
              <p className="font-semibold">{isAr ? DAYS_AR[s.day_of_week] : DAYS_EN[s.day_of_week]}{isAr ? "،" : ","} {w.cairo}</p>
              <p className="text-xs text-foreground/60">{tr("Cairo time", "بتوقيت القاهرة")} · {s.duration_min} {tr("minutes", "دقيقة")}</p>
              {w.differs && <p className="mt-1 text-sm" dir="ltr">{tr("Your time: ", "بتوقيتك: ")}{w.mine}</p>}
              <div className="mt-3">
                <div className="h-2 overflow-hidden rounded-full bg-muted" aria-hidden="true">
                  <div className="h-full rounded-full" style={{ width: `${Math.min(100, (s.taken / s.min_to_run) * 100)}%`, backgroundColor: accentColor }} />
                </div>
                <p className="mt-1 text-xs text-foreground/70">
                  {/* No seat counts (Re, 22 Dec 2026): capacity is internal. */}
                  {s.status === "live"
                    ? tr("Group running, you can still join", "المجموعة بدأت، ويمكنك الانضمام")
                    : s.taken >= s.min_to_run
                      ? tr("Enough students to start", "اكتمل العدد للبدء")
                      : s.taken === 0
                      ? tr("Starts when 3 students join. Be the first.".replace("3", String(s.min_to_run)), `تبدأ عند انضمام ${s.min_to_run} طلاب. كن أول المنضمين.`)
                      : tr(deT`${s.taken} of ${s.min_to_run} students needed to start`, `${s.taken} من ${s.min_to_run} طلاب مطلوبين للبدء`)}
                </p>
              </div>
              <Button className="mt-3 w-full" disabled={full} onClick={() => setChosen(s)} style={{ backgroundColor: accentColor, color: "#fff" }}>
                {full ? tr("Full", "اكتملت") : tr("Save my seat", "احجز مقعدي")}
              </Button>
            </div>
          );
        })}
      </div>

      {suggestedOpen ? (
        <p className="mt-4 text-center text-xs text-foreground/60">
          {tr("None suit you? A new student-suggested class is open above: joining it is the fastest way to start.",
            "لا يناسبك أي موعد؟ يوجد أعلاه موعد جديد اقترحه طالب، والانضمام إليه أسرع طريقة للبدء.")}
        </p>
      ) : course === "hungarian" || level ? (
        <SuggestTime className="mt-4"
          source={course === "hungarian" ? "hu_group" : `hu_group_${course}${track ? `_${track}` : ""}_${level}`}
          description={tr(
            "Pick one of the teacher's free hours. Once she confirms, it becomes a new weekly group class with your seat saved, and other students can join it.",
            "اختر من الأوقات المتاحة للمعلمة. بعد موافقتها يصبح موعدًا أسبوعيًا لمجموعة جديدة ومقعدك محجوز فيه، ويمكن لطلاب آخرين الانضمام.",
          )} />
      ) : null}

      <Dialog open={!!chosen} onOpenChange={(o) => { if (!o) close(); }}>
        <DialogContent className="max-w-md">
          {code ? (
            <>
              <DialogHeader>
                <DialogTitle>{tr("Your seat is saved", "تم حجز مقعدك")}</DialogTitle>
                <DialogDescription>
                  {tr(
                    "One last step: open Telegram so we can reach you the moment the group is ready. Just press Start.",
                    "خطوة أخيرة: افتح تيليجرام لنتواصل معك فور اكتمال المجموعة. اضغط Start فقط.",
                  )}
                </DialogDescription>
              </DialogHeader>
              <Button asChild className="w-full" style={{ backgroundColor: accentColor, color: "#fff" }}>
                <a href={`https://t.me/${BOT}?start=${code}`} target="_blank" rel="noopener">{tr("Open Telegram and press Start", "افتح تيليجرام واضغط Start")}</a>
              </Button>
              <p className="text-xs text-foreground/60">
                {tr("No Telegram? No problem, we will write to you on the contact you gave.", "ليس لديك تيليجرام؟ لا مشكلة، سنراسلك على وسيلة التواصل التي كتبتها.")}
              </p>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>{tr("Save your seat", "احجز مقعدك")}</DialogTitle>
                <DialogDescription>
                  {chosen && `${isAr ? DAYS_AR[chosen.day_of_week] : DAYS_EN[chosen.day_of_week]}${isAr ? "،" : ","} ${when(chosen).cairo} ${tr("Cairo time", "بتوقيت القاهرة")}. ${tr("Free to reserve. You pay only when the group is ready.", "الحجز مجاني. تدفع فقط عند اكتمال المجموعة.")}`}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-3">
                {me && !editMe ? (
                  <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/40 p-3 text-sm">
                    <div>
                      <p className="font-medium">{tr("Booking as", "الحجز باسم")} {name}</p>
                      <p className="text-xs text-foreground/60" dir="ltr">{contact}</p>
                    </div>
                    <button type="button" className="text-xs underline" onClick={() => setEditMe(true)}>{tr("Change", "تعديل")}</button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1">
                      <Label htmlFor="hg-name">{tr("Name", "الاسم")}</Label>
                      <Input id="hg-name" autoComplete="name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="hg-contact">{tr("WhatsApp number or email", "رقم واتساب أو البريد")}</Label>
                      <Input id="hg-contact" autoComplete="tel" dir="ltr" value={contact} maxLength={120} onChange={(e) => setContact(e.target.value)} />
                    </div>
                  </>
                )}
                <div className="space-y-1">
                  <Label htmlFor="hg-country">{tr("Country", "البلد")}</Label>
                  <select id="hg-country" value={country} onChange={(e) => setCountry(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                    <option value="">{tr("Choose your country", "اختر بلدك")}</option>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{isAr ? COUNTRY_AR[c] ?? c : c}</option>)}
                    <option value="Other">{tr("Other", "أخرى")}</option>
                  </select>
                </div>
                {priceLabel() && (
                  <p className="text-sm text-foreground/70">
                    {packageLabel
                      ? tr(deT`Your package: ${priceLabel()}.`, `باقتك: ${priceLabel()}.`)
                      : tr(deT`Price: ${priceLabel()} for 4 classes a month.`, `السعر: ${priceLabel()} لـ ٤ حصص في الشهر.`)}
                    {localText() && ` ${tr(deT`About ${localText()} in your currency.`, `حوالي ${localText()} بعملتك.`)}`}
                  </p>
                )}
                {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
                <Button className="w-full" disabled={busy || name.trim().length < 2 || contact.trim().length < 5 || !country} onClick={reserve}
                  style={{ backgroundColor: accentColor, color: "#fff" }}>
                  {busy ? tr("Saving...", "جارٍ الحجز...") : tr("Save my seat", "احجز مقعدي")}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default HungarianGroupPicker;
