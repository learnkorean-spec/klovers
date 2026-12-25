import { de, deT } from "@/i18n/deRuntime";
import { getSessionId } from "@/lib/leadSession";
import SuggestTime from "@/components/SuggestTime";
import { useEffect, useState } from "react";
import { CalendarDays, CheckCircle2, Download, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { withTimeout } from "@/lib/withTimeout";
import { WHATSAPP_BASE } from "@/lib/siteConfig";
import { readLevelResult } from "@/lib/courseBrand";
import { trackAndOpenWhatsApp } from "@/lib/leadTracking";

/**
 * Free group trial widget (30 min, up to 10) for Reham's own courses (Hungarian,
 * Arabic-for-foreigners, English). Deliberately generic across all three —
 * `language` is the only thing that varies per landing page — because it's
 * the same teacher and one shared slot calendar (book-personal-trial /
 * personal_trial_slots), not three separate systems.
 *
 * Distinct from the Korean /free-trial flow (book-trial, trial_slots), which
 * is built for weekly group cohorts across multiple teachers. This is
 * intentionally lighter: a short list of open slots, a short form, and a
 * WhatsApp fallback that's always visible — not just shown when slots run
 * out — since "neither time works" is a real, expected outcome for a solo
 * teacher's calendar, not an edge case.
 */

type Slot = {
  id: string;
  date: string; // YYYY-MM-DD
  start_time: string;
  start_time_12h: string;
  duration_min: number;
  timezone: string;
  audience?: string | null;
  /** Confirmed bookings; the most booked time comes first. */
  booked?: number;
};

/**
 * Who each group trial is explained to (Re, 21 Dec 2026). Hungarian and
 * English split by the visitor's own language; the Arabic course is taught
 * in English, so it splits by region instead.
 */
const AUDIENCE_LABELS: Record<string, { en: string; ar: string }> = {
  arabic_speakers: { en: "Explained in Arabic", ar: "الشرح بالعربية" },
  english_speakers: { en: "Explained in English", ar: "الشرح بالإنجليزية" },
  americas: { en: "Americas time", ar: "توقيت الأمريكتين" },
  europe_gulf: { en: "Europe and Gulf time", ar: "توقيت أوروبا والخليج" },
};
const AUDIENCE_ORDER = ["arabic_speakers", "english_speakers", "americas", "europe_gulf", ""];

export type PersonalTrialLanguage = "hungarian" | "arabic" | "english";

/**
 * Trial guide shown on the "booked" screen (10 Dec 2026). Personal-trial
 * bookings get no confirmation email, so the success screen is the one place
 * every new trial student is sure to see. Built by books/trial-guide-hu/build.py
 * and books/trial-guide-courses/build.py.
 */
const TRIAL_GUIDES: Partial<Record<PersonalTrialLanguage, { en: string; ar: string }>> = {
  hungarian: {
    en: "/books/Klovers-Hungarian-Trial-Guide-EN.pdf",
    ar: "/books/Klovers-Hungarian-Trial-Guide-AR.pdf",
  },
  english: { en: "/books/Klovers-English-Trial-Guide-EN.pdf", ar: "/books/Klovers-English-Trial-Guide-AR.pdf" },
  arabic: { en: "/books/Klovers-Arabic-Trial-Guide-EN.pdf", ar: "/books/Klovers-Arabic-Trial-Guide-AR.pdf" },
};

interface PersonalTrialBookingProps {
  language: PersonalTrialLanguage;
  /** Hex color for the primary accent (selected slot, submit button). */
  accentColor?: string;
  accentHoverColor?: string;
  whatsappMessage?: { en: string; ar: string };
}

/** The instant a slot starts: its wall-clock date/time read in its own zone. */
function slotInstant(date: string, time: string, tz: string): Date {
  const [h, m] = time.split(":");
  const asUTC = new Date(`${date}T${(h ?? "00").padStart(2, "0")}:${(m ?? "00").padStart(2, "0")}:00Z`);
  try {
    const seen = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
      hour12: false,
    }).format(asUTC).replace(", ", "T").replace("T24:", "T00:");
    return new Date(asUTC.getTime() - (new Date(`${seen}Z`).getTime() - asUTC.getTime()));
  } catch {
    return asUTC;
  }
}

/** Day of the slot in the visitor's own time zone. */
function formatSlotDate(slot: { date: string; start_time: string; timezone: string }, isAr: boolean): string {
  return slotInstant(slot.date, slot.start_time, slot.timezone).toLocaleDateString(isAr ? "ar-EG" : "en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

/** Time of the slot in the visitor's own time zone, in the site's language only. */
function formatSlotTime(slot: { date: string; start_time: string; timezone: string }, isAr: boolean): string {
  return slotInstant(slot.date, slot.start_time, slot.timezone).toLocaleTimeString(isAr ? "ar-EG" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}

const yourTime = (isAr: boolean) => (isAr ? "بتوقيتك" : de("your time"));

/** Bookable for at least two more hours, the same limit as the server. */
const stillOpen = (s: Slot) => slotInstant(s.date, s.start_time, s.timezone).getTime() >= Date.now() + 2 * 3600_000;

/** Times saved with the last deploy (scripts/build-trial-times.mjs); [] when there are none. */
async function savedSlots(language: string): Promise<Slot[]> {
  try {
    const res = await fetch("/trial-times.json", { cache: "no-cache" });
    if (!res.ok) return [];
    const list = (await res.json())?.[language];
    return Array.isArray(list) ? (list as Slot[]).filter(stillOpen) : [];
  } catch {
    return [];
  }
}

const PersonalTrialBooking = ({
  language,
  accentColor = "#a9502f",
  accentHoverColor = "#8f4227",
  whatsappMessage,
}: PersonalTrialBookingProps) => {
  const { language: siteLanguage } = useLanguage();
  const isAr = siteLanguage === "ar";
  const tr = (en: string, ar: string) => (isAr ? ar : de(en));
  const { toast } = useToast();

  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState<Slot | null>(null);
  const [meetingUrl, setMeetingUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoadingSlots(true);
      setLoadFailed(false);
      let live = false;
      const saved = savedSlots(language).then((list) => {
        // Shown at once; the live list below replaces it.
        if (!cancelled && !live && list.length > 0) {
          setSlots(list);
          setLoadingSlots(false);
        }
        return list;
      });
      let found: Slot[] | null = null;
      // A slow or failing server must not look like "no times left", and must
      // not leave the visitor on a spinner: two tries, then a button.
      for (let i = 0; i < 2 && !found && !cancelled; i++) {
        try {
          const { data, error } = await withTimeout(
            supabase.functions.invoke("book-personal-trial", { body: { action: "list", language } }),
            12000,
            "trial times",
          );
          if (!error && data?.slots) found = data.slots as Slot[];
        } catch (e) {
          console.warn("[PersonalTrialBooking] times did not load:", e);
        }
      }
      if (cancelled) return;
      live = true;
      // Server unreachable: keep the saved times. Booking checks the seat again.
      const shown = found ?? (await saved);
      if (cancelled) return;
      setSlots(shown);
      setSelectedSlotId((id) => (id && shown.some((s) => s.id === id) ? id : null));
      setLoadFailed(!found && shown.length === 0);
      setLoadingSlots(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [language, attempt]);

  const defaultWaText = tr(
    "Hi! I'd like to book a trial lesson but none of the available times work for me, can we find another time?",
    "مرحبًا، أرغب في حجز حصة تجريبية لكن المواعيد المتاحة لا تناسبني، هل يمكننا الاتفاق على موعد آخر؟",
  );
  const waText = whatsappMessage ? tr(whatsappMessage.en, whatsappMessage.ar) : defaultWaText;
  const waHref = `${WHATSAPP_BASE}?text=${encodeURIComponent(waText)}`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlotId) return;
    if (!name.trim()) {
      toast({ title: tr("Please enter your name", "من فضلك أدخل اسمك"), variant: "destructive" });
      return;
    }
    if (!email.trim() && !whatsapp.trim()) {
      toast({
        title: tr("Please add an email or WhatsApp number", "من فضلك أضف بريدًا إلكترونيًا أو رقم واتساب"),
        variant: "destructive",
      });
      return;
    }

    setSubmitting(true);
    const levelResult = readLevelResult(language);
    const { data, error } = await supabase.functions.invoke("book-personal-trial", {
      body: {
        action: "book",
        slot_id: selectedSlotId,
        language,
        name: name.trim(),
        email: email.trim() || undefined,
        whatsapp: whatsapp.trim() || undefined,
        // The level test result kept in this browser, so the teacher sees it.
        notes: levelResult ? `Level test: ${levelResult}` : undefined,
        // Ties this booking to its lead_events visit (sister-site trial click, utm).
        session_id: getSessionId(),
        source_page: window.location.pathname,
      },
    });
    setSubmitting(false);

    if (error || !data?.success) {
      const reply = (error as { context?: Response } | null)?.context;
      const code = typeof reply?.json === "function"
        ? await reply.json().then((b: { error_code?: string }) => b?.error_code).catch(() => undefined)
        : undefined;
      if (code === "slot_taken") {
        toast({
          title: tr("That time was just taken. Please pick another one.", "تم حجز هذا الموعد للتو. من فضلك اختر موعدًا آخر."),
          variant: "destructive",
        });
        // Only a time that is really gone leaves the list.
        setSlots((prev) => (prev ? prev.filter((s) => s.id !== selectedSlotId) : prev));
        setSelectedSlotId(null);
        return;
      }
      toast({
        title: tr("Something went wrong. Please try again or message us on WhatsApp.", "حدث خطأ ما. من فضلك حاول مرة أخرى أو راسلنا على واتساب."),
        variant: "destructive",
      });
      return;
    }

    setMeetingUrl((data as { meeting_url?: string | null }).meeting_url ?? null);
    setBooked(slots?.find((s) => s.id === selectedSlotId) ?? null);
  };

  if (booked) {
    return (
      <Card className="border-2" style={{ borderColor: accentColor }}>
        <CardContent className="p-8 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 mb-4" style={{ color: accentColor }} aria-hidden="true" />
          <h3 className="text-xl font-bold text-foreground mb-2">
            {tr("Your trial lesson is booked!", "تم حجز حصتك التجريبية!")}
          </h3>
          <p className="text-foreground/70">
            {tr(
              deT`${formatSlotDate(booked, false)} at ${formatSlotTime(booked, false)} (${yourTime(false)})`,
              `${formatSlotDate(booked, true)} الساعة ${formatSlotTime(booked, true)} (${yourTime(true)})`,
            )}
          </p>
          {meetingUrl && (
            <p className="mt-3 text-sm">
              {tr("Your class link: ", "رابط الحصة: ")}
              <a href={meetingUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline" dir="ltr">{meetingUrl}</a>
            </p>
          )}
          <p className="mt-3 text-sm text-foreground/60">
            {meetingUrl ? tr(
              "Save this link. We'll also remind you by email or WhatsApp before the class.",
              "احفظ هذا الرابط، وسنذكّرك أيضًا عبر البريد الإلكتروني أو واتساب قبل الحصة.",
            ) : tr(
              "We'll reach out by email or WhatsApp to confirm and send the class link.",
              "سنتواصل معك عبر البريد الإلكتروني أو واتساب للتأكيد وإرسال رابط الحصة.",
            )}
          </p>
          {TRIAL_GUIDES[language] && (
            <div className="mt-6">
              <Button asChild className="rounded-full font-semibold hover:brightness-95" style={{ backgroundColor: "#FFFF00", color: "#111111" }}>
                <a href={isAr ? TRIAL_GUIDES[language]!.ar : TRIAL_GUIDES[language]!.en} download target="_blank" rel="noopener">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  {tr("Download your trial guide (PDF)", "حمّل دليل حصتك التجريبية (PDF)")}
                </a>
              </Button>
              <p className="mt-2 text-xs text-foreground/60">
                {tr("What happens in your 30 minutes and how to get ready.", "ماذا يحدث في الثلاثين دقيقة، وكيف تستعد للحصة.")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-6 md:p-8">
        <h3 className="flex items-center gap-2 text-xl font-bold text-foreground mb-5">
          <CalendarDays className="h-5 w-5" style={{ color: accentColor }} aria-hidden="true" />
          {tr("Book a free trial lesson", "احجز حصة تجريبية مجانية")}
        </h3>
        <p className="-mt-3 mb-5 text-sm text-foreground/70">
          {tr("A free 30 minute group trial, up to 10 people.", "حصة تجريبية جماعية مجانية، 30 دقيقة، حتى 10 أشخاص.")}
        </p>

        {loadingSlots ? (
          <div className="flex items-center gap-2 text-foreground/60 py-4">
            <Loader2 className="h-4 w-4 animate-spin" />
            {tr("Loading available times…", "جارٍ تحميل المواعيد المتاحة…")}
          </div>
        ) : loadFailed ? (
          <div role="alert" className="space-y-3 py-2">
            <p className="text-foreground/80">
              {tr("The times didn't load. Please try again.", "لم يتم تحميل المواعيد. من فضلك حاول مرة أخرى.")}
            </p>
            <Button type="button" variant="outline" className="min-h-11" onClick={() => setAttempt((n) => n + 1)}>
              {tr("Try again", "حاول مرة أخرى")}
            </Button>
          </div>
        ) : slots && slots.length > 0 ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label className="mb-2 block">{tr("Pick a day and a time", "اختر اليوم والوقت المناسب")}</Label>
              {AUDIENCE_ORDER.filter((a) => slots.some((s) => (s.audience ?? "") === a)).map((a) => (
                <div key={a || "any"} className="mb-4">
                  {AUDIENCE_LABELS[a] && (
                    <p className="mb-2 text-sm font-semibold text-foreground/80">{tr(AUDIENCE_LABELS[a].en, AUDIENCE_LABELS[a].ar)}</p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {slots.filter((s) => (s.audience ?? "") === a).map((slot) => {
                      const isSelected = selectedSlotId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedSlotId(slot.id)}
                          className="rounded-xl border px-4 py-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                          style={isSelected ? { borderColor: accentColor, backgroundColor: `${accentColor}1a` } : undefined}
                        >
                          {(slot.booked ?? 0) > 0 && (
                            <div className="mb-1 text-xs font-semibold" style={{ color: accentColor }}>
                              {tr(deT`Most chosen: ${slot.booked} already booked`, `الأكثر اختيارًا: حجز ${slot.booked} بالفعل`)}
                            </div>
                          )}
                          <div className="font-semibold text-foreground">{formatSlotDate(slot, isAr)}</div>
                          <div className="text-sm text-foreground/70">
                            {formatSlotTime(slot, isAr)} {yourTime(isAr)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {selectedSlotId && (
              <div className="space-y-4 pt-1">
                <div>
                  <Label htmlFor="pt-name">{tr("Your name", "اسمك")}</Label>
                  <Input id="pt-name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="pt-email">{tr("Email", "البريد الإلكتروني")}</Label>
                    <Input id="pt-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="pt-whatsapp">{tr("WhatsApp number", "رقم واتساب")}</Label>
                    <Input id="pt-whatsapp" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
                  </div>
                </div>
                <p className="text-xs text-foreground/60">
                  {tr("Email or WhatsApp: just one is enough.", "البريد الإلكتروني أو واتساب: يكفي أحدهما.")}
                </p>
                <Button
                  type="submit"
                  size="lg"
                  disabled={submitting}
                  className="w-full rounded-full font-bold text-white"
                  style={{ backgroundColor: accentColor }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = accentHoverColor)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = accentColor)}
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    tr("Confirm trial lesson", "تأكيد الحصة التجريبية")
                  )}
                </Button>
              </div>
            )}
          </form>
        ) : (
          <p className="text-foreground/70">
            {tr(
              "No open times right now, message us on WhatsApp and we'll find one together.",
              "لا توجد مواعيد متاحة حاليًا، راسلنا على واتساب ولنتفق على موعد معًا.",
            )}
          </p>
        )}

        <SuggestTime source={`personal_trial_${language}`} className="mt-6" />

        <div className="mt-6 pt-6 border-t text-center">
          <p className="text-sm text-foreground/60 mb-3">
            {tr("None of these times work for you?", "لا يناسبك أي من هذه المواعيد؟")}
          </p>
          <Button
            type="button"
            variant="outline"
            className="rounded-full gap-2"
            onClick={(e) => {
              e.preventDefault();
              void trackAndOpenWhatsApp(waHref, { cta_label: `personal_trial_${language}` });
            }}
          >
            <MessageCircle className="h-4 w-4" />
            {tr("Message us on WhatsApp instead", "راسلنا على واتساب بدلًا من ذلك")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalTrialBooking;
