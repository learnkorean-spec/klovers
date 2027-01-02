import { de, deT } from "@/i18n/deRuntime";
import PayLaterCard from "@/components/PayLaterCard";
import SuggestTime from "@/components/SuggestTime";
import CourseTeacherChooser from "@/components/CourseTeacherChooser";
import { useState, useMemo, useEffect, useRef } from "react";
import rehamPhoto from "@/assets/reham-teacher.jpg";
import { useSearchParams } from "react-router-dom";
import { useSEO } from "@/hooks/useSEO";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, ArrowRight, CreditCard, LogIn, CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import SchedulePicker from "@/components/SchedulePicker";
import KloverIcon from "@/components/KloverIcon";
import { useLanguage } from "@/contexts/LanguageContext";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { fetchPrivateAvailability } from "@/lib/privateAvailability";
import { LEVEL_SELECT_OPTIONS, normalizeLevel, getLevelByKey } from "@/constants/levels";
import { CLASS_CARD_PAYMENT, WHATSAPP_BASE } from "@/lib/siteConfig";
import { trackAndOpenWhatsApp, logLeadEvent } from "@/lib/leadTracking";
import { getAttribution } from "@/lib/leadSession";
import { CURRENCY_NAMES_AR, chargedText, localPriceText } from "@/lib/localPrice";
import { type TierKey, type ClassType, type Duration, tierCountries, DURATION_CLASSES, normalizeCountry, resolveCurrency, getPriceFor, formatMoney, tierPrices } from "@/lib/stripePrices";
import { toast } from "@/hooks/use-toast";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import { track } from "@/lib/tracking";
import { convertSlotToTimezone } from "@/lib/admin-utils";
import { setUserTimezone } from "@/lib/viewerTimezone";
import { RATING, STUDENTS_TAUGHT, TEACHING_YEARS_COUNT, toArabicDigits } from "@/lib/trustFigures";
import { countryLabel } from "@/lib/countryNames";
import { ipCountry } from "@/hooks/useVisitorCountry";

type Step = 1 | 2 | 3 | 4;

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const allCountries = (Object.keys(tierCountries) as TierKey[]).flatMap((tier) =>
  tierCountries[tier].map((c) => ({ country: c, tier }))
);
allCountries.sort((a, b) => a.country.localeCompare(b.country));

// The Egyptian prices used to be copied into this file. They now come from
// stripePrices.ts, which the pricing page and /enroll read too — one table, so
// the three cannot disagree about what a month costs.

const durationClasses = DURATION_CLASSES;

// Private and dynamically-suggested group times are preferences, not rows in
// schedule_packages, so their ids must never be sent as package_id.
const isPreferenceSlot = (id: string | null) => !!id && (id.startsWith("private-") || id.startsWith("dynamic-"));

// Arabic currency names (same map as PricingSection), so an Arabic price reads
// "١٬٢٠٠ جنيه" rather than "1,200 EGP".
const CURRENCY_AR = CURRENCY_NAMES_AR;
/** 1200 -> "١٬٢٠٠", 22.5 -> "٢٢٫٥": Arabic-Indic digits with Arabic separators. */
const arNumber = (n: number): string =>
  toArabicDigits(n.toLocaleString("en-US", { maximumFractionDigits: 2 })).replace(/,/g, "٬").replace(/\./g, "٫");
/** Arabic money: whole pounds for EGP (as formatMoney does), no trailing ".00". */
const formatMoneyAr = (amount: number, currency: string): string =>
  `${arNumber(currency === "EGP" ? Math.round(amount) : Math.round(amount * 100) / 100)} ${CURRENCY_AR[currency] ?? currency}`;
/** 1 -> "شهر واحد", 3 -> "٣ أشهر", 6 -> "٦ أشهر". */
const monthsAr = (n: number): string => (n === 1 ? "شهر واحد" : n === 2 ? "شهران" : `${toArabicDigits(n)} ${n <= 10 ? "أشهر" : "شهرًا"}`);
/** 4 -> "٤ حصص", 12 -> "١٢ حصة", 24 -> "٢٤ حصة" (3–10 plural, 11+ singular). */
const classesAr = (n: number): string => (n === 1 ? "حصة واحدة" : n === 2 ? "حصتان" : `${toArabicDigits(n)} ${n <= 10 ? "حصص" : "حصة"}`);


/** "6:00 PM" -> "18:00". */
const toClock24 = (label: string): string | null => {
  const m = label.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!m) return null;
  const h = (Number(m[1]) % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return `${String(h).padStart(2, "0")}:${m[2]}`;
};

const EnrollNowPage = () => {

  useEffect(() => {
    const el = document.createElement("script");
    el.id = "enroll-jsonld";
    el.setAttribute("type", "application/ld+json");
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Korean Language Classes by Klovers",
      "description": "Live Korean classes with a real teacher. Group and private options available for all levels.",
      "provider": {
        "@type": "Organization",
        "name": "Klovers",
        "url": "https://kloversegy.com"
      },
      "inLanguage": "en",
      "courseMode": "online",
      "url": "https://kloversegy.com/enroll-now",
      "breadcrumb": {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://kloversegy.com/" },
          { "@type": "ListItem", "position": 2, "name": "Pricing", "item": "https://kloversegy.com/pricing" },
          { "@type": "ListItem", "position": 3, "name": "Enroll Now", "item": "https://kloversegy.com/enroll-now" }
        ]
      }
    });
    document.head.appendChild(el);
    return () => { el.remove(); };
  }, []);

  useEffect(() => { track.pageView(); }, []);

  const [searchParams] = useSearchParams();
  const { t, tArray, language } = useLanguage();
  const isAr = language === "ar";
  const isId = language === "id";
  useSEO({
    title: isAr ? "التسجيل في حصص الكورية" : isId ? "Daftar Kelas Bahasa Korea" : de("Enroll in Korean Classes | Klovers"),
    description: isAr
      ? "التسجيل في كلوفرز: اختيار نوع الحصة والجدول، ثم بدء التحدث بالكورية بثقة في حصص مباشرة عبر الإنترنت مع معلمة حقيقية."
      : isId
      ? "Bergabung dengan Klovers: pilih jenis kelas dan jadwal, lalu mulai berbicara bahasa Korea dengan percaya diri di kelas online langsung bersama guru asli."
      : de("Join Klovers: choose your class type and schedule, then start speaking Korean with confidence in live online classes with a real teacher."),
    canonical: isAr ? "https://kloversegy.com/ar/enroll-now" : "https://kloversegy.com/enroll-now",
    alternates: { en: "https://kloversegy.com/enroll-now", ar: "https://kloversegy.com/ar/enroll-now" },
  });
  const localDayNames: string[] = tArray("enrollNow", "dayNames").length === 7
    ? tArray("enrollNow", "dayNames") as string[]
    : DAY_NAMES;

  const initialStep = Number(searchParams.get("step")) as Step;
  // Step 3 was removed (redundant with Step 2) — legacy URLs that point to 3
  // bump to 4 so returning users land on Pay & Enroll.
  const [step, setStep] = useState<Step>(
    initialStep === 2 ? 2 :
    initialStep === 3 ? 4 :
    initialStep === 4 ? 4 : 1
  );
  // 24 Nov 2026: each step is logged once per visit, so the admin funnel can
  // show where people stop between "enrolment is open" and paying. Until now
  // only the final checkout click was recorded (6 events ever).
  const stepsLogged = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (stepsLogged.current.has(step)) return;
    stepsLogged.current.add(step);
    try {
      logLeadEvent({ source_type: "enroll", cta_label: `step_${step}_viewed`, metadata: { language: isAr ? "ar" : isId ? "id" : "en" } });
    } catch { /* tracking never blocks enrolment */ }
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  const [classType, setClassType] = useState<ClassType>(
    (searchParams.get("classType") as ClassType) || "group"
  );
  const [selectedCountry, setSelectedCountry] = useState(normalizeCountry(searchParams.get("country")));
  // null until the profile has been looked at, so the seeding effect below can
  // tell "not loaded yet" from "loaded, and the column was empty".
  const [profileCountry, setProfileCountry] = useState<string | null>(null);
  const [duration, setDuration] = useState<Duration | null>(
    searchParams.get("duration") ? (Number(searchParams.get("duration")) as Duration) : null
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  // WhatsApp number — always asked, always required. Without it, a seat
  // booking has no way to be followed up if the student never returns
  // (see "no phone anywhere in the enroll flow" — Nov 2026).
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [pickedEgyptMethod, setEgyptPaymentMethod] = useState<string>("");
  // Cards are off for now, so InstaPay is the only method and is already chosen.
  const egyptPaymentMethod = CLASS_CARD_PAYMENT ? pickedEgyptMethod : "instapay";
  const nav = useNavigate();

  // Rehydrate from URL params first, then localStorage draft as fallback
  const getDraft = (): Record<string, string> => {
    try {
      const raw = localStorage.getItem("enroll_draft");
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  };
  const draft = getDraft();
  const p = (key: string) => searchParams.get(key) || draft[key] || "";

  // Schedule preferences — restore from URL if returning from signup
  const [timezone, setTimezone] = useState(() => p("tz") || Intl.DateTimeFormat().resolvedOptions().timeZone);
  useEffect(() => { setUserTimezone(timezone); }, [timezone]);

  // Country first, timezone second — a single rule, shared with /enroll, instead
  // of a string compare that missed "egypt", "ismailia", "Other" and a blank.
  const resolvedCountry = useMemo(() => normalizeCountry(selectedCountry, timezone), [selectedCountry, timezone]);
  const isEgypt = resolvedCountry === "Egypt";

  // ?country= wins, then profiles.country, then the timezone. The column is
  // blank for most students, so in practice the timezone is what seeds this.
  useEffect(() => {
    if (selectedCountry || profileCountry === null) return;
    const seeded = normalizeCountry(profileCountry, timezone);
    if (seeded) {
      setSelectedCountry(seeded);
      return;
    }
    // Still unknown: the IP address, as on the pricing page (2 Jan 2027). Most
    // time zones name no country, so a visitor from, say, New York saw no price
    // and a grey Next: 26 sessions opened this step in 28 days and 8 passed it.
    // Only a country that is on the list, and never over her own choice.
    let live = true;
    void ipCountry().then((c) => {
      if (live && allCountries.some((x) => x.country === c)) setSelectedCountry((cur) => cur || c);
    });
    return () => { live = false; };
  }, [selectedCountry, profileCountry, timezone]);
  const [preferredDays, setPreferredDays] = useState<string[]>(() => {
    const d = p("days") || p("day");
    return d ? d.split(",").map((s: string) => s.trim()).filter(Boolean) : [];
  });

  // Schedule slot selection
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(p("groupId") || null);
  const [selectedGroupName, setSelectedGroupName] = useState<string>(p("groupName"));

  // Korean level selection — selectedLevel stores the canonical DB key (e.g. "hangul", "l1")
  const [selectedLevel, setSelectedLevel] = useState(p("level"));

  // Private only: the chosen slot ids, one per day. The first is the class she
  // must pick; any more days a week are optional (Re, 22 Dec 2026).
  const [privatePicks, setPrivatePicks] = useState<string[]>(() => p("picks").split(",").filter(Boolean));

  // First-time discount
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  // Promo code
  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState<{
    code: string; discount_pct: number | null; discount_flat: number | null; currency: string | null;
  } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");

  // Level-specific slot days+times from schedule_packages (includes packageId)
  const [levelSlots, setLevelSlots] = useState<{ day: string; time: string; packageId: string; seatsLeft: number }[]>([]);
  // True from the moment a level is picked until its times arrive, so the
  // "no live schedule" note never flashes before the real slots load.
  const [slotsLoading, setSlotsLoading] = useState(false);
  // Group classes are taught in Arabic or in English and never mixed (Re,
  // 23 Dec 2026). null = not chosen by hand: the class in the link decides,
  // then the language of the page.
  const [groupLanguagePick, setGroupLanguagePick] = useState<"arabic" | "english" | null>(null);
  const [groupLanguage, setGroupLanguage] = useState<"arabic" | "english">(isAr ? "arabic" : "english");
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(p("packageId") || null);

  // Draft cleanup is deferred — only clear after successful payment initiation (see handlePay)

  // FIX #1: Explicit rehydration of days/level from URL params on mount
  useEffect(() => {
    const daysParam = searchParams.get("days") || searchParams.get("day");
    if (daysParam && preferredDays.length === 0) {
      setPreferredDays(daysParam.split(",").map(s => s.trim()).filter(Boolean));
    }
    const lvl = searchParams.get("level");
    if (lvl && !selectedLevel) {
      setSelectedLevel(lvl);
    }
    const ph = searchParams.get("phone") || getDraft().phone;
    if (ph && !phone) {
      setPhone(ph);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentional: run once on mount to rehydrate from URL


  // Day names indexed by day_of_week number
  // Track whether this is the initial load (to avoid clearing rehydrated preferredDays)
  const [initialLevelLoad, setInitialLevelLoad] = useState(true);

  // Reset slots when classType changes. Skip the very first run: on mount it
  // used to wipe the day/package that a direct link (?days=, ?packageId=,
  // ?slot=) had just put into state, so shared links never preselected a class.
  const classTypeFirstRun = useRef(true);
  useEffect(() => {
    if (classTypeFirstRun.current) { classTypeFirstRun.current = false; return; }
    setLevelSlots([]);
    setPreferredDays([]);
      setPrivatePicks([]);
    setSelectedPackageId(null);
  }, [classType]);

  // Fetch available days+times from schedule_packages when level changes
  useEffect(() => {
    setLevelSlots([]);
    // Only clear preferredDays on level change AFTER initial load (don't clear rehydrated state)
    if (!initialLevelLoad) {
      setPreferredDays([]);
      setPrivatePicks([]);
      setSelectedPackageId(null);
    }
    setSlotsLoading(Boolean(selectedLevel));
    if (!selectedLevel) return;

    // Private classes: real teacher availability, ranked group-demand-free
    // first (29 Sep 2026 Phase 2 — spec "PRIVATE LESSON EXPERIENCE": private
    // students should see ALL genuinely open teacher slots, locked ones
    // excluded, slots with no group demand ranked first). Backed by
    // fn_private_slot_options(), Phase 1's scoring function, which already
    // excludes LOCKED conflicts (blocked windows, running private classes,
    // running/full groups) — replaces the old static app_settings-only
    // fetchPrivateAvailability(), kept below only as a fallback if the RPC
    // is unreachable. Two spread times per day (earliest + latest open),
    // same button count/shape as before ("times must be different in the
    // days" fix stays intact).
    if (classType === "private") {
      const loadPrivate = async () => {
        let slots: { day: string; time: string; packageId: string; seatsLeft: number }[] = [];
        try {
          const { data, error } = await supabase.rpc("fn_private_slot_options" as any, { p_limit: 300 });
          if (error) throw error;
          const rows = (data as any[]) || [];
          if (rows.length > 0) {
            const byDay: Record<string, any[]> = {};
            for (const r of rows) (byDay[r.day_name] ||= []).push(r);
            for (const day of DAY_NAMES) {
              const dayRows = (byDay[day] || []).slice().sort((a, b) => a.start_time.localeCompare(b.start_time));
              if (dayRows.length === 0) continue;
              const picks = dayRows.length > 1 && dayRows[0].start_time !== dayRows[dayRows.length - 1].start_time
                ? [dayRows[0], dayRows[dayRows.length - 1]]
                : [dayRows[0]];
              for (const r of picks) {
                // The options are Cairo times; show them on the student's clock.
                const local = convertSlotToTimezone(r.day_of_week, r.start_time, r.timezone || "Africa/Cairo", timezone);
                slots.push({
                  day: local.weekday,
                  time: local.timeFormatted,
                  packageId: `private-${r.day_of_week}-${r.start_time}`,
                  seatsLeft: 99,
                });
              }
            }
          }
        } catch (e) {
          console.error("fn_private_slot_options failed, falling back to static config:", e);
        }
        if (slots.length === 0) {
          const { options } = await fetchPrivateAvailability();
          slots = options.map((opt) => {
            const local = convertSlotToTimezone(opt.dayIndex, opt.time, "Africa/Cairo", timezone);
            return { day: local.weekday, time: local.timeFormatted, packageId: `private-${opt.dayIndex}-${opt.time}`, seatsLeft: 99 };
          });
        }
        const to24 = (t: string) => toClock24(t) ?? t;
        slots.sort((a, b) => DAY_NAMES.indexOf(a.day) - DAY_NAMES.indexOf(b.day) || to24(a.time).localeCompare(to24(b.time)));
        // A time Re already confirmed for her comes in the link: show it, chosen.
        const confirmed = initialLevelLoad ? searchParams.get("time")?.match(/^([A-Z][a-z]+day) (\d{2}):(\d{2})$/) : null;
        if (confirmed && DAY_NAMES.includes(confirmed[1])) {
          const h = Number(confirmed[2]);
          const slot = { day: confirmed[1], time: `${h % 12 || 12}:${confirmed[3]} ${h < 12 ? "AM" : "PM"}`, packageId: `private-confirmed-${confirmed[2]}${confirmed[3]}`, seatsLeft: 99 };
          setLevelSlots([slot, ...slots]);
          applyPrivatePicks([slot]);
          setInitialLevelLoad(false);
          return;
        }
        setLevelSlots(slots);
        // Restore the earlier picks, or (old links carry only day names) the first time of each day.
        const wantedIds = privatePicks.length > 0 ? privatePicks : [selectedPackageId ?? ""];
        let restored = wantedIds.map((id) => slots.find((s) => s.packageId === id)).filter(Boolean) as typeof slots;
        if (restored.length === 0 && initialLevelLoad) {
          restored = preferredDays.map((d) => slots.find((s) => s.day === d)).filter(Boolean) as typeof slots;
        }
        applyPrivatePicks(restored);
        setInitialLevelLoad(false);
      };
      loadPrivate().finally(() => setSlotsLoading(false));
      return;
    }

    // Group classes: existing logic
    const fetchLevelSlots = async () => {
      const normalizedLevel = normalizeLevel(selectedLevel);
      const { data } = await supabase
        .from("schedule_packages")
        .select("id, day_of_week, start_time, capacity, timezone, class_language")
        .eq("level", normalizedLevel)
        .eq("is_active", true)
        .neq("course_type", "private")
        .order("day_of_week");
      const allRows = (data as any[]) || [];
      const linkedId = searchParams.get("slot") || selectedPackageId;
      const wantedLanguage: "arabic" | "english" = groupLanguagePick
        ?? allRows.find((r: any) => r.id === linkedId)?.class_language
        ?? (isAr ? "arabic" : "english");
      setGroupLanguage(wantedLanguage);
      const rows = allRows.filter((r: any) => r.class_language === wantedLanguage);

      // Compute seats_left per package (same pattern as SchedulePicker).
      // A level with no configured package (Level 2/3 today) skips the queries
      // and goes straight to the engine-suggested options below.
      const pkgIds = rows.map((r: any) => r.id);
      // Demand per package, as a count from the server. Reading
      // pkg_group_members here directly gives a student only her OWN row and a
      // logged-out visitor nothing (RLS), so every slot looked empty and the
      // ranking below never happened for anyone but an admin. The RPC returns
      // one number per package and nothing about who the members are.
      const pkgMemberCount: Record<string, number> = {};
      const { data: demandRows, error: demandErr } = pkgIds.length === 0
        ? { data: [] as any[], error: null }
        : await supabase.rpc("enroll_package_demand" as any, { p_package_ids: pkgIds });
      if (!demandErr) {
        for (const d of (demandRows as any[]) || []) pkgMemberCount[d.package_id] = d.active_members || 0;
      } else {
        // The function is not there yet (migration 20261113170000 pending):
        // the previous direct read, which is at least right for admins.
        const { data: groups } = pkgIds.length === 0 ? { data: [] as any[] } : await supabase
          .from("pkg_groups")
          .select("id, package_id")
          .in("package_id", pkgIds)
          .eq("is_active", true);
        const groupList = (groups as any[]) || [];
        const groupIds = groupList.map((g: any) => g.id);

        const memberCounts: Record<string, number> = {};
        if (groupIds.length > 0) {
          const { data: members } = await supabase
            .from("pkg_group_members")
            .select("group_id")
            .in("group_id", groupIds)
            .eq("member_status", "active");
          for (const m of (members as any[]) || []) {
            memberCounts[m.group_id] = (memberCounts[m.group_id] || 0) + 1;
          }
        }

        for (const g of groupList) {
          pkgMemberCount[g.package_id] = (pkgMemberCount[g.package_id] || 0) + (memberCounts[g.id] || 0);
        }
      }

      // 29 Sep 2026: an EMPTY group slot is not a hard reservation. If a private
      // lesson / blocked window / running group has taken its time, drop it —
      // fn_locked_group_packages() says which (function may not exist yet or may
      // fail: then nothing is dropped, i.e. the previous behaviour).
      let lockedIds = new Set<string>();
      if (rows.length > 0) try {
        const { data: lockedRows, error: lockedErr } = await supabase.rpc("fn_locked_group_packages" as any, { p_level: normalizedLevel });
        if (!lockedErr) lockedIds = new Set(((lockedRows as any[]) || []).map((x: any) => x.package_id));
      } catch { /* keep previous behaviour */ }
      const usableRows = rows.filter((r: any) => !lockedIds.has(r.id));

      // Deduplicate by admin-side day_of_week; convert each slot to the learner's timezone for display
      const seen = new Set<number>();
      const slots: { day: string; time: string; packageId: string; seatsLeft: number; demand: number }[] = [];
      for (const r of usableRows) {
        if (!seen.has(r.day_of_week)) {
          seen.add(r.day_of_week);
          const srcTz = r.timezone || "Africa/Cairo";
          const local = convertSlotToTimezone(r.day_of_week, r.start_time, srcTz, timezone);
          const demand = pkgMemberCount[r.id] || 0;
          const seatsLeft = Math.max(0, (r.capacity || 5) - demand);
          // A full group is not an option: leave it out so the student still
          // gets two usable days (the engine backfills below).
          if (seatsLeft <= 0) continue;
          slots.push({ day: local.weekday, time: local.timeFormatted, packageId: r.id, seatsLeft, demand });
        }
      }
      // 29 Sep 2026 Phase 2 (spec "GROUP COURSE BOOKING EXPERIENCE" +
      // "GROUP CONCENTRATION"): show only the top two recommended times
      // instead of every configured day, so new students concentrate into
      // groups that are already forming rather than fragmenting further.
      // Ranked by real existing demand (pkg_group_members count) first, then
      // by remaining seats, then day order — all real, bookable
      // schedule_packages rows; nothing here touches any existing enrollment.
      const ranked = slots
        .slice()
        .sort((a, b) => b.demand - a.demand || b.seatsLeft - a.seatsLeft || rows.findIndex(r => r.id === a.packageId) - rows.findIndex(r => r.id === b.packageId));
      const topSlots: { day: string; time: string; packageId: string; seatsLeft: number }[] =
        (ranked.length > 2 ? ranked.slice(0, 2) : ranked).map(({ demand, ...s }) => s);

      // A student must always get TWO days to choose from. If fewer than two
      // bookable groups are left (a slot was taken by a private lesson, or the
      // level has no group configured yet), fill from the scoring engine: same
      // Cairo hour as the class still offered where possible (15:00 otherwise),
      // on days not already shown. Preference only (no package yet), same as
      // private times.
      // Arabic only: a suggested time opens as an Arabic class. English groups
      // are opened by Re.
      if (topSlots.length < 2 && wantedLanguage === "arabic") {
        try {
          const { data: sug } = await supabase.rpc("fn_suggest_group_slots" as any, { p_level: normalizedLevel, p_count: 400 });
          const cands = ((sug as any[]) || []);
          const usedDow = new Set<number>(rows.map((r: any) => r.day_of_week as number));
          const wantTime = rows.length > 0 ? String((usableRows[0] ?? rows[0]).start_time).slice(0, 5) : "15:00";
          while (topSlots.length < 2) {
            const pick = cands.find((c: any) => !usedDow.has(c.day_of_week) && c.start_time === wantTime)
              ?? cands.find((c: any) => !usedDow.has(c.day_of_week));
            if (!pick) break;
            usedDow.add(pick.day_of_week);
            const local = convertSlotToTimezone(pick.day_of_week, pick.start_time, pick.timezone || "Africa/Cairo", timezone);
            topSlots.push({ day: local.weekday, time: local.timeFormatted, packageId: `dynamic-${pick.day_of_week}-${pick.start_time}`, seatsLeft: 99 });
          }
        } catch (e) {
          console.error("fn_suggest_group_slots backfill failed:", e);
        }
      }
      // Direct join link (/join/hangul-friday -> ?slot=<schedule_packages.id>):
      // show that exact class and select it, even when it is not one of the
      // two ranked suggestions. A full or inactive class is simply not in
      // `slots`, so the student falls back to the normal choices.
      const wantedSlotId = searchParams.get("slot");
      const wantedSlot = wantedSlotId ? slots.find((s) => s.packageId === wantedSlotId) : undefined;
      if (wantedSlot && initialLevelLoad) {
        const { demand: _d, ...wanted } = wantedSlot;
        const rest = topSlots.filter((s) => s.packageId !== wanted.packageId);
        topSlots.splice(0, topSlots.length, wanted, ...rest.slice(0, 1));
        setPreferredDays([wanted.day]);
        setSelectedPackageId(wanted.packageId);
      }
      setLevelSlots(topSlots);
      // A time zone change can move the chosen class to another local day.
      const stillChosen = topSlots.find((s) => s.packageId === selectedPackageId);
      if (stillChosen && !initialLevelLoad) setPreferredDays([stillChosen.day]);

      // On initial load, restore selectedPackageId from rehydrated preferredDays.
      // Check the shown top-2 first, then the full ranked list — a returning
      // user's earlier pick may have since dropped out of the top-2.
      if (initialLevelLoad && preferredDays.length > 0) {
        const matchSlot = topSlots.find(s => s.day === preferredDays[0]) || slots.find(s => s.day === preferredDays[0]);
        if (matchSlot) setSelectedPackageId(matchSlot.packageId);
        setInitialLevelLoad(false);
      } else {
        setInitialLevelLoad(false);
      }
    };
    fetchLevelSlots().finally(() => setSlotsLoading(false));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedLevel, classType, timezone, groupLanguagePick, isAr]); // intentional: initialLevelLoad/preferredDays are read+written inside; adding them causes infinite loop

  useEffect(() => {
    const checkFirstTime = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { setProfileCountry(""); return; }
      setUserId(session.user.id);
      setEmail(session.user.email || "");

      // Prefer profile name → user_metadata name → email prefix as last resort
      const metaName = session.user.user_metadata?.name || "";
      const { data: profile } = await supabase
        .from("profiles")
        .select("name, country, course_level_key, level, phone")
        .eq("user_id", session.user.id)
        .maybeSingle();
      setProfileCountry((profile as any)?.country || "");
      const profilePhone = (profile as any)?.phone?.trim();
      if (profilePhone) setPhone((cur) => cur || profilePhone);
      // Prefill the level the placement test (or the student) already set,
      // unless one came in through the URL or was already picked.
      const knownLevel = normalizeLevel((profile as any)?.course_level_key || (profile as any)?.level || "");
      if (knownLevel && LEVEL_SELECT_OPTIONS.some((l) => l.value === knownLevel)) {
        setSelectedLevel((cur) => cur || knownLevel);
      }
      const profileName = (profile as any)?.name || "";
      const fallbackName = (session.user.email || "").split("@")[0];
      setName(profileName || metaName || fallbackName);

      const { count } = await supabase
        .from("enrollments")
        .select("id", { count: "exact", head: true })
        .eq("user_id", session.user.id)
        .eq("payment_status", "PAID");

      if (count === 0) setIsFirstTime(true);
    };
    checkFirstTime();
  }, []);

  const tier = useMemo(() => {
    const match = allCountries.find((c) => c.country === resolvedCountry);
    return match?.tier ?? null;
  }, [resolvedCountry]);

  // Egyptian students may pay by card (Re, 6 Oct 2026). Stripe charges the
  // dollar tier price, so that path shows USD and the same first-time discount
  // create-checkout applies; InstaPay stays in EGP.
  const egyptCard = isEgypt && egyptPaymentMethod === "card";
  const payByCard = !isEgypt || egyptCard;
  // Outside Egypt with cards off: book now, pay later by bank transfer (Re, 28 Dec 2026).
  const bankOnly = payByCard && !CLASS_CARD_PAYMENT;
  // A code is only valid in one currency: drop it when the method (EGP <-> USD) changes.
  useEffect(() => { setPromoApplied(null); }, [payByCard, selectedCountry]);
  const priced = useMemo(() => {
    if (!duration) return null;
    if (egyptCard) {
      const usd = tier ? tierPrices[tier]?.[classType]?.[duration] : undefined;
      return typeof usd === "number" ? { amount: usd, currency: "USD" } : null;
    }
    return getPriceFor(selectedCountry, timezone, classType, duration);
  }, [selectedCountry, timezone, classType, duration, egyptCard, tier]);
  // Each extra weekly day of a private booking is another package (Re, 28 Dec
  // 2026). Egypt gets it on the pay page; a bank booking gets it here, and
  // cardPayLater.ts checks the day count again on the server.
  const weeklyDays = bankOnly && classType === "private" ? Math.max(1, privatePicks.length) : 1;
  const totalClasses = duration ? durationClasses[duration] * weeklyDays : 0;
  const originalPrice = priced ? priced.amount * weeklyDays : null;
  const currency = priced?.currency ?? resolveCurrency(selectedCountry, timezone);

  /** Price in the page language: "1,200 EGP" / "$25.00" in English, "١٬٢٠٠ جنيه" / "٢٥ دولار" in Arabic. */
  const money = (amount: number, cur: string) => (isAr ? formatMoneyAr(amount, cur) : formatMoney(amount, cur));
  const monthsLabel = (d: number) => (isAr ? monthsAr(d) : isId ? `${d} bulan` : `${d} ${d === 1 ? t("enrollNow.month") : t("enrollNow.months")}`);
  const classesLabel = (n: number) => (isAr ? classesAr(n) : isId ? `${n} kelas` : `${n} ${t("enrollNow.classes")}`);

  /** A USD charge in the student's own currency, or null when it is charged as shown. */
  const local = (amount: number, cur: string) =>
    egyptCard ? null : localPriceText({ amount, currency: cur }, normalizeCountry(selectedCountry, timezone), isAr, true);
  /** One duration button's price label, in the student's own currency. */
  const priceLabelFor = (d: Duration) => {
    const p = getPriceFor(selectedCountry, timezone, classType, d);
    return p ? local(p.amount, p.currency) ?? money(p.amount, p.currency) : "—";
  };
  const chargedLabelFor = (d: Duration) => {
    const p = getPriceFor(selectedCountry, timezone, classType, d);
    return p && local(p.amount, p.currency) ? chargedText(p, isAr, isId) : null;
  };

  const discountAmount = isFirstTime && originalPrice && payByCard ? Math.round(originalPrice * 0.1 * 100) / 100 : 0;
  const promoDiscountAmount = useMemo(() => {
    if (!promoApplied || !originalPrice) return 0;
    const base = originalPrice - discountAmount;
    if (promoApplied.discount_pct) return Math.round(base * promoApplied.discount_pct / 100 * 100) / 100;
    if (promoApplied.discount_flat) return Math.min(promoApplied.discount_flat, base);
    return 0;
  }, [promoApplied, originalPrice, discountAmount]);
  const finalPrice = originalPrice ? Math.max(0, originalPrice - discountAmount - promoDiscountAmount) : null;

  const phoneDigits = phone.replace(/[^0-9]/g, "");
  const phoneIsValid = phoneDigits.length >= 8 && phoneDigits.length <= 15;

  const canBookLater = !!userId && !!duration && finalPrice !== null && !!selectedLevel && preferredDays.length > 0 && phoneIsValid;

  const canProceedStep1 = !!selectedCountry && !!tier && !!duration;

  // Day selection: always 1 preferred day
  const maxDays = 1;
  const toggleDay = (day: string) => {
    setPreferredDays((prev) => {
      if (prev.includes(day)) {
        setSelectedPackageId(null);
        return prev.filter((d) => d !== day);
      }
      // Always single-select: replace any existing
      const slot = levelSlots.find((s) => s.day === day);
      setSelectedPackageId(slot?.packageId ?? null);
      return [day];
    });
  };

  // Private classes offer several times per day (see levelSlots load above),
  // so selection is keyed by the exact slot (packageId), not just the day.
  // A student may take more than one day a week: one time per day.
  const applyPrivatePicks = (slots: { day: string; packageId: string }[]) => {
    setPrivatePicks(slots.map((s) => s.packageId));
    setPreferredDays(slots.map((s) => s.day));
    setSelectedPackageId(slots[0]?.packageId ?? null);
  };
  const selectPrivateSlot = (slot: { day: string; packageId: string }) => {
    const chosen = privatePicks
      .map((id) => levelSlots.find((s) => s.packageId === id))
      .filter(Boolean) as typeof levelSlots;
    applyPrivatePicks(
      privatePicks.includes(slot.packageId)
        ? chosen.filter((s) => s.packageId !== slot.packageId)
        : [...chosen.filter((s) => s.day !== slot.day), slot],
    );
  };

  /** What goes in enrollments.preferred_time: "18:00", or every chosen day with its time. */
  const chosenTime = (): string | null => {
    const picked = classType === "private" && privatePicks.length > 0
      ? (privatePicks.map((id) => levelSlots.find((s) => s.packageId === id)).filter(Boolean) as typeof levelSlots)
      : levelSlots.filter((s) => s.day === preferredDays[0]).slice(0, 1);
    if (picked.length === 0) return null;
    if (picked.length === 1) return toClock24(picked[0].time);
    return picked.map((s) => `${s.day} ${toClock24(s.time)}`).join(", ");
  };

  // Build a URL that preserves all current selections so user can return after signup
  const buildReturnUrl = (targetStep: Step) => {
    const params = new URLSearchParams();
    params.set("classType", classType);
    if (selectedCountry) params.set("country", selectedCountry);
    if (duration) params.set("duration", String(duration));
    params.set("step", String(targetStep));
    if (preferredDays.length) params.set("days", preferredDays.join(","));
    if (privatePicks.length) params.set("picks", privatePicks.join(","));
    if (timezone) params.set("tz", timezone);
    if (selectedGroupId) params.set("groupId", selectedGroupId);
    if (selectedGroupName) params.set("groupName", selectedGroupName);
    if (selectedLevel) params.set("level", selectedLevel);
    if (selectedPackageId) params.set("packageId", selectedPackageId);
    if (phone.trim()) params.set("phone", phone.trim());
    return `/enroll-now?${params.toString()}`;
  };

  // Who teaches her. The database fills in Re when none is chosen.
  const [teacherId, setTeacherId] = useState<string>();

  // Private only: the field she studies for, with keywords, to pick materials.
  const [studyFocus, setStudyFocus] = useState<string>(() => draft.focus || "");

  // Save draft to localStorage as backup (in case URL params are lost e.g. social login)
  const saveDraft = () => {
    const draftData: Record<string, string> = {};
    if (classType) draftData.classType = classType;
    if (selectedCountry) draftData.country = selectedCountry;
    if (duration) draftData.duration = String(duration);
    if (preferredDays.length) draftData.days = preferredDays.join(",");
    if (privatePicks.length) draftData.picks = privatePicks.join(",");
    if (timezone) draftData.tz = timezone;
    if (selectedGroupId) draftData.groupId = selectedGroupId;
    if (selectedGroupName) draftData.groupName = selectedGroupName;
    if (selectedLevel) draftData.level = selectedLevel;
    if (selectedPackageId) draftData.packageId = selectedPackageId;
    if (phone.trim()) draftData.phone = phone.trim();
    if (studyFocus.trim()) draftData.focus = studyFocus.trim();
    draftData.step = "4";
    localStorage.setItem("enroll_draft", JSON.stringify(draftData));
  };

  const handleGoToStep3 = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      saveDraft(); // backup to localStorage in case social login loses URL
      const returnUrl = buildReturnUrl(4);
      toast({ title: t("auth.accountRequired"), description: t("auth.accountRequiredDesc"), variant: "destructive" });
      nav(`/signup?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }
    // Keep the student's WhatsApp number on her profile so it's there the
    // moment her enrollment lands in the admin dashboard (notify_new_enrollment
    // reads profiles.phone) — not just in the lead record.
    const trimmedPhone = phone.trim();
    if (trimmedPhone) {
      supabase.from("profiles").update({ phone: trimmedPhone }).eq("user_id", session.user.id).then(() => {});
    }
    submitLead(); // lead capture on checkout entry (moved from removed Step 3)
    setStep(4);
  };

  const canProceedStep2 = !!selectedLevel && preferredDays.length > 0 && phoneIsValid;

  const handleEgyptOrder = async () => {
    if (!duration) return;
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        saveDraft();
        const returnUrl = buildReturnUrl(4);
        toast({ title: t("enrollToasts.pleaseLogIn"), description: t("enrollToasts.pleaseLogInDesc"), variant: "destructive" });
        nav(`/login?redirect=${encodeURIComponent(returnUrl)}`);
        return;
      }
      // Sync country + WhatsApp number to profile
      if (resolvedCountry && session.user.id) {
        supabase.from("profiles").update({ country: resolvedCountry }).eq("user_id", session.user.id).then(() => {});
      }
      if (phone.trim() && session.user.id) {
        supabase.from("profiles").update({ phone: phone.trim() }).eq("user_id", session.user.id).then(() => {});
      }

      const { data, error } = await supabase.rpc("create_egypt_order", {
        _plan_type: classType,
        _duration: duration,
      } as any);
      if (error) {
        const desc = error.message?.includes("not found") || error.code === "PGRST202"
          ? "Backend function 'create_egypt_order' is missing or not accessible. Please contact support."
          : error.message;
        throw new Error(desc);
      }
      // Save schedule preferences + level to the enrollment and profile
      const enrollmentId = data as string;
        if (enrollmentId) {
        const schedPrefs: any = {};
        if (preferredDays.length > 0) {
          schedPrefs.preferred_days = preferredDays;
          schedPrefs.preferred_day = preferredDays[0];
        }
        const time = chosenTime();
        if (time) schedPrefs.preferred_time = time;
        if (selectedPackageId && !isPreferenceSlot(selectedPackageId)) schedPrefs.package_id = selectedPackageId;
        if (timezone) schedPrefs.timezone = timezone;
        // Always write level to enrollment (triggers sync to profile via DB trigger)
        if (selectedLevel) schedPrefs.level = normalizeLevel(selectedLevel);
        if (egyptPaymentMethod) schedPrefs.payment_method = egyptPaymentMethod;
        if (teacherId) schedPrefs.teacher_id = teacherId;
        if (Object.keys(schedPrefs).length > 0) {
          await supabase.from("enrollments").update(schedPrefs).eq("id", enrollmentId);
        }
        // Level sync to profile is handled by DB trigger on enrollments.level
        // Saved on its own so it can never stop the schedule above being saved.
        if (classType === "private" && studyFocus.trim()) {
          await supabase.from("enrollments").update({ study_focus: studyFocus.trim() } as any).eq("id", enrollmentId);
        }
      }
      track.initiateCheckout({ value: finalPrice ?? 0, currency });
      logLeadEvent({ source_type: "enroll", cta_label: "checkout", metadata: { value: finalPrice ?? 0, country: selectedCountry } });
      nav(`/pay/${enrollmentId}`);
    } catch (err: any) {
      console.error("Egypt order failed:", err);
      toast({ title: t("enrollToasts.orderError"), description: t("enrollToasts.genericError"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // normalizeLevel imported from constants

  const submitLead = async () => {
    try {
      const attribution = getAttribution();
      const { error } = await supabase.functions.invoke("submit-lead", {
        body: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          country: selectedCountry,
          level: selectedLevel ? normalizeLevel(selectedLevel) : "",
          goal: `${classType} ${duration}mo – ${tier} tier, ${preferredDays.join("/")}, tz:${timezone}`,
          plan_type: classType,
          duration: `${duration}mo`,
          schedule: preferredDays.join("/"),
          timezone: timezone,
          source: isEgypt ? "egypt" : CLASS_CARD_PAYMENT ? "stripe" : "bank_transfer",
          user_id: userId || undefined,
          utm_source: attribution.utm_source,
          utm_medium: attribution.utm_medium,
          utm_campaign: attribution.campaign,
          utm_content: attribution.utm_content,
          gclid: attribution.gclid,
        },
      });
      if (error) {
        console.error("Lead submit failed:", error);
        toast({ title: t("enrollToasts.leadCaptureFailed"), description: t("enrollToasts.genericError"), variant: "destructive" });
      }
    } catch (err) {
      console.error("Lead submit error:", err);
      toast({ title: t("enrollToasts.couldNotSave"), description: t("enrollToasts.couldNotSaveDesc"), variant: "destructive" });
    }
  };

  // Apply promo code
  const applyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoLoading(true);
    setPromoError("");
    setPromoApplied(null);
    const { data, error } = await supabase
      .from("promo_codes")
      .select("code, discount_pct, discount_flat, currency, max_uses, uses_count, expires_at, active")
      .eq("code", code)
      .eq("active", true)
      .maybeSingle();
    if (error || !data) {
      setPromoError(isAr ? "رمز الخصم غير صحيح. تُرجى المراجعة والمحاولة مرة أخرى." : isId ? "Kode promo tidak valid. Mohon periksa dan coba lagi." : de("Invalid promo code. Please check and try again."));
      setPromoLoading(false);
      return;
    }
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      setPromoError(isAr ? "انتهت صلاحية رمز الخصم." : isId ? "Kode promo ini sudah kedaluwarsa." : de("This promo code has expired."));
      setPromoLoading(false);
      return;
    }
    if (data.max_uses !== null && data.uses_count >= data.max_uses) {
      setPromoError(isAr ? "وصل رمز الخصم إلى الحد الأقصى للاستخدام." : isId ? "Kode promo ini sudah mencapai batas penggunaan." : de("This promo code has reached its usage limit."));
      setPromoLoading(false);
      return;
    }
    if (data.currency && data.currency !== currency) {
      setPromoError(isAr ? `هذا الرمز صالح فقط للدفع بعملة ${CURRENCY_AR[data.currency] ?? data.currency}.` : isId ? `Kode ini hanya berlaku untuk pembayaran dalam ${data.currency}.` : deT`This code is only valid for ${data.currency} payments.`);
      setPromoLoading(false);
      return;
    }
    setPromoApplied({ code: data.code, discount_pct: data.discount_pct, discount_flat: data.discount_flat, currency: data.currency });
    toast({ title: isAr ? `طُبّق رمز الخصم «${code}»` : isId ? `Kode promo "${code}" berhasil diterapkan!` : deT`Promo code "${code}" applied!` });
    setPromoLoading(false);
  };

  const handlePay = async () => {
    // Block payment if core schedule fields are missing (package is optional — may be preference-only)
    if (!selectedLevel || preferredDays.length === 0 || !phoneIsValid) {
      toast({ title: t("enrollToasts.missingSchedule"), description: t("enrollToasts.missingScheduleDesc"), variant: "destructive" });
      setStep(2);
      return;
    }
    if (!tier || !duration || !finalPrice || !userId) return;

    if (isEgypt && !egyptCard) {
      // Submit lead async before Egypt order
      submitLead();
      await handleEgyptOrder();
      return;
    }

    // Paid later by bank transfer: the booking button below does it.
    if (bankOnly) return;

    // Auth is enforced — user must be logged in at this point

    // A) Enforce auth before Stripe checkout
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      saveDraft();
      const returnUrl = buildReturnUrl(4);
      toast({ title: t("enrollToasts.accountRequired"), description: t("enrollToasts.accountRequiredDesc"), variant: "destructive" });
      nav(`/signup?redirect=${encodeURIComponent(returnUrl)}`);
      return;
    }

    if (loading) return; // Prevent double-click race condition
    setLoading(true);
    try {
      // Submit lead async (don't block checkout)
      submitLead();

      // Sync country + WhatsApp number to profile
      if (resolvedCountry && session.user.id) {
        supabase.from("profiles").update({ country: resolvedCountry }).eq("user_id", session.user.id).then(() => {});
      }
      if (phone.trim() && session.user.id) {
        supabase.from("profiles").update({ phone: phone.trim() }).eq("user_id", session.user.id).then(() => {});
      }

      const normalizedLevel = normalizeLevel(selectedLevel);
      const lowerEmail = email.trim().toLowerCase();

      // Level sync to profile is handled by DB trigger on enrollments.level

      // B) Upsert enrollment BEFORE calling create-checkout (safety net)
      const schedFields: Record<string, any> = {
        level: normalizedLevel,
        preferred_day: preferredDays[0],
        timezone,
        status: "PENDING_PAYMENT",
      };
      if (selectedPackageId && !isPreferenceSlot(selectedPackageId)) schedFields.package_id = selectedPackageId;
      if (preferredDays.length > 0) schedFields.preferred_days = preferredDays;
      const time = chosenTime();
      if (time) schedFields.preferred_time = time;
      if (classType === "private" && studyFocus.trim()) schedFields.study_focus = studyFocus.trim();
      if (teacherId) schedFields.teacher_id = teacherId;

      const { data: existingRows } = await supabase
        .from("enrollments")
        .select("id")
        .eq("user_id", session.user.id)
        .in("status", ["PENDING", "PENDING_PAYMENT", "DRAFT"] as any)
        .order("created_at", { ascending: false })
        .limit(1);

      if (existingRows && existingRows.length > 0) {
        await supabase.from("enrollments").update(schedFields as any).eq("id", existingRows[0].id);
      }

      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          tier,
          classType,
          duration,
          name: name.trim(),
          email: lowerEmail,
          level: normalizedLevel,
          package_id: (selectedPackageId && !isPreferenceSlot(selectedPackageId)) ? selectedPackageId : "",
          schedule: {
            timezone,
            preferred_days: preferredDays,
          },
        },
      });

      if (error) {
        const desc = error.message?.includes("FunctionNotFound") || error.message?.includes("404")
          ? "Backend function 'create-checkout' is not deployed. Please contact support."
          : error.message;
        throw new Error(desc);
      }
      if (data?.error) {
        throw new Error(data.error);
      }
      if (data?.url) {
        // C) Post-checkout: update enrollment again (belt + suspenders)
        const { data: postRows } = await supabase
          .from("enrollments")
          .select("id")
          .eq("user_id", session.user.id)
          .in("status", ["PENDING", "PENDING_PAYMENT", "DRAFT"] as any)
          .order("created_at", { ascending: false })
          .limit(1);

        if (postRows && postRows.length > 0) {
          await supabase.from("enrollments").update(schedFields as any).eq("id", postRows[0].id);
        }

        // Clear draft BEFORE opening Stripe (so user can't lose state on back-nav)
        localStorage.removeItem("enroll_draft");
        window.location.href = data.url;
      }
    } catch (err: any) {
      console.error("Checkout failed:", err);
      toast({ title: t("enrollToasts.checkoutError"), description: t("enrollToasts.genericError"), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const levelLabelAr = selectedLevel ? getLevelByKey(normalizeLevel(selectedLevel))?.shortLabel_ar ?? "" : "";

  // Order summary in the page language: the level as its label (not the raw
  // key "l1"), the days as local day names with the time the student chose, and
  // the timezone without underscores.
  const summaryLevel = LEVEL_SELECT_OPTIONS.find((l) => l.value === selectedLevel)?.label ?? selectedLevel;
  // "7:00 PM" -> "7:00 م" on the Arabic page.
  const timeInPageLanguage = (tm: string) =>
    isAr ? tm.replace(/\s*PM/i, " م").replace(/\s*AM/i, " ص") : tm;
  const summaryDays = preferredDays
    .map((d, pickIndex) => {
      const idx = DAY_NAMES.indexOf(d);
      const name = idx >= 0 ? (localDayNames[idx] ?? d) : d;
      const slot = classType === "private"
        ? levelSlots.find((s) => s.packageId === privatePicks[pickIndex]) ?? levelSlots.find((s) => s.day === d)
        : levelSlots.find((s) => s.day === d);
      const time = slot?.time ? timeInPageLanguage(slot.time) : "";
      return time ? `${name} ${time}` : name;
    })
    .join(isAr ? "، " : ", ");

  const stepLabels = [t("enrollNow.choosePlan"), t("enrollNow.schedule"), t("enrollNow.payEnroll")];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="container mx-auto px-4 pt-24 pb-12 max-w-2xl">

        {/* Social proof banner */}
        <div className="flex items-center justify-center gap-3 flex-wrap mb-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">{isAr ? <><strong className="text-foreground">{toArabicDigits(RATING.value)}</strong> على جوجل ({toArabicDigits(RATING.count)} تقييمات)</> : <><strong className="text-foreground">{RATING.value}</strong> {isId ? `di Google (${RATING.count} ulasan)` : deT`on Google (${RATING.count} reviews)`}</>}</span>
          <span className="text-border">·</span>
          <span className="flex items-center gap-1">{isAr ? <>أكثر من <strong className="text-foreground">{toArabicDigits(STUDENTS_TAUGHT.replace("+", ""))}</strong> طالب خلال {toArabicDigits(TEACHING_YEARS_COUNT)} عامًا</> : <><strong className="text-foreground">{STUDENTS_TAUGHT}</strong> {isId ? `siswa diajar selama ${TEACHING_YEARS_COUNT} tahun` : deT`students taught over ${TEACHING_YEARS_COUNT} years`}</>}</span>
          <span className="text-border">·</span>
          <span className="flex items-center gap-1">{isAr ? "من الهانغول حتى المستوى السادس" : isId ? "Dari Hangul sampai Level 6" : de("From Hangul to Level 6")}</span>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {stepLabels.map((label, i) => (
              <div key={i} className="flex flex-col items-center gap-1 flex-1">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                  step > i + 1 ? "bg-klovers-green text-charcoal" :
                  step === i + 1 ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" :
                  "bg-muted text-muted-foreground"
                }`}>
                  {step > i + 1 ? "✓" : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${step >= i + 1 ? "text-foreground" : "text-muted-foreground"}`}>{label}</span>
              </div>
            ))}
          </div>
          {/* Progress track */}
          <div className="relative h-1.5 bg-muted rounded-full mx-4 sm:mx-12">
            <div
              className="absolute inset-y-0 start-0 bg-primary rounded-full transition-all duration-500"
              style={{ width: `${(Math.min(step - 1, 2) / 2) * 100}%` }}
            />
          </div>
        </div>

        {/* STEP 1: Choose Plan */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <h1 className="text-2xl font-semibold leading-none tracking-tight">{t("enrollNow.chooseYourPlan")}</h1>
              <p className="text-muted-foreground">{t("enrollNow.chooseYourPlanDesc")}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              <CourseTeacherChooser course="korean" teacherId={teacherId} onTeacher={setTeacherId} />

              <div className="space-y-2">
                <Label>{t("enrollNow.classType")}</Label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setClassType("group")}
                    className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-w-0 px-2 py-4 text-center rounded-lg border-2 transition-all flex flex-col items-center gap-2 sm:px-4 ${
                      classType === "group" ? "border-primary bg-accent" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <KloverIcon name="books-stack" className="h-6 w-6" />
                    <span className="max-w-full break-words text-sm font-semibold sm:text-base text-foreground">{t("enrollNow.groupClasses")}</span>
                    <span className="text-xs text-muted-foreground">{t("enrollNow.learnWithOthers")}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setClassType("private")}
                    className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background min-w-0 px-2 py-4 text-center rounded-lg border-2 transition-all flex flex-col items-center gap-2 sm:px-4 ${
                      classType === "private" ? "border-primary bg-accent" : "border-border hover:border-primary/50"
                    }`}
                  >
                    <KloverIcon name="lightbulb-sprout" className="h-6 w-6" />
                    <span className="max-w-full break-words text-sm font-semibold sm:text-base text-foreground">{t("enrollNow.privateClasses")}</span>
                    <span className="text-xs text-muted-foreground">{t("enrollNow.oneOnOne")}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t("enrollNow.yourCountry")}</Label>
                <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                  <SelectTrigger aria-label={t("enrollNow.yourCountry")}>
                    <div className="flex items-center gap-2">
                      <KloverIcon name="globe-plane" className="h-4 w-4 text-muted-foreground" />
                      <SelectValue placeholder={t("enrollNow.selectCountry")} />
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {allCountries.map(({ country }) => (
                      <SelectItem key={country} value={country}>{countryLabel(country, isAr)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {tier && (
                <>
                  <div className="bg-muted rounded-lg p-4">
                    <p className="text-sm text-muted-foreground mb-1">{t("enrollNow.pricingTier")}</p>
                    <Badge>{isAr ? `الفئة ${({ local: "المحلية", regional: "الإقليمية", global: "العالمية" } as Record<string, string>)[tier] ?? tier}` : isId ? `Tingkat ${({ local: "Lokal", regional: "Regional", global: "Global" } as Record<string, string>)[tier] ?? tier}` : deT`${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier`}</Badge>
                  </div>

                  <div className="space-y-2">
                    <Label>{t("enrollNow.duration")}</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {([1, 3, 6] as Duration[]).map((d) => (
                        <button
                          type="button"
                          key={d}
                          onClick={() => setDuration(d)}
                          className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background p-3 rounded-lg border-2 transition-all text-center ${
                            duration === d ? "border-primary bg-accent" : "border-border hover:border-primary/50"
                          }`}
                        >
                          <p className="font-bold text-foreground">{monthsLabel(d)}</p>
                          <p className="text-xs text-muted-foreground">{classesLabel(durationClasses[d])}</p>
                          <p className="text-sm font-bold text-foreground mt-1">{priceLabelFor(d)}</p>
                          {chargedLabelFor(d) && <p className="text-xs text-muted-foreground">{chargedLabelFor(d)}</p>}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {isFirstTime && payByCard && (
                <div className="bg-accent rounded-lg p-3 flex items-center gap-2 text-sm">
                  <KloverIcon name="badge-blossom" className="h-5 w-5 text-primary flex-shrink-0" />
                  <span className="text-accent-foreground font-medium">{t("enrollNow.welcomeDiscount")}</span>
                </div>
              )}

              <Button type="button" className="w-full" size="lg" disabled={!canProceedStep1} onClick={() => setStep(2)}>
                {t("enrollNow.next")} <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
              {!canProceedStep1 && (
                <p className="text-xs text-muted-foreground text-center">
                  {!selectedCountry ? t("enrollNow.selectCountryError") : !duration ? t("enrollNow.chooseDurationError") : ""}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* STEP 2: Schedule Preferences */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setStep(1)} aria-label={isAr ? "العودة إلى الخطوة السابقة" : isId ? "Kembali ke langkah sebelumnya" : de("Back to previous step")}>
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <div>
                  <h1 className="text-2xl font-semibold leading-none tracking-tight flex items-center gap-2">
                    <KloverIcon name="calendar-blossom" className="h-6 w-6" /> {t("enrollNow.schedulePreferences")}
                  </h1>
                  <p className="text-muted-foreground text-sm">{t("enrollNow.schedulePreferencesDesc")}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Korean Level */}
              <div className="space-y-2">
                <Label>{t("enrollNow.koreanLevel")}</Label>
                <Select value={selectedLevel} onValueChange={setSelectedLevel}>
                  <SelectTrigger aria-label={t("enrollNow.koreanLevel")}><SelectValue placeholder={t("enrollNow.selectLevel")} /></SelectTrigger>
                  <SelectContent>
                    {LEVEL_SELECT_OPTIONS.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>

              {/* WhatsApp number — always asked, always required. The only way
                  the admin can follow up if a booking is missed or email
                  bounces (Nov 2026: enrollments had no phone field at all). */}
              <div className="space-y-1.5">
                <Label htmlFor="enroll-phone" className="flex items-center gap-1.5">
                  <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" />
                  {isAr ? "رقم الواتساب" : isId ? "Nomor WhatsApp" : de("WhatsApp number")}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="enroll-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+20 10 0000 0000"
                  className="text-start"
                />
                <p className="text-xs text-muted-foreground">
                  {isAr
                    ? "للتواصل عند الحاجة، حتى إن لم يصل البريد الإلكتروني."
                    : isId
                    ? "Supaya kami bisa menghubungi kamu bila diperlukan, meskipun email tidak sampai."
                    : de("So we can reach you if needed, even if an email doesn't arrive.")}
                </p>
              </div>

              {classType === "private" && (
                <div className="space-y-1.5">
                  <Label htmlFor="enroll-focus">
                    {isAr ? "بتتعلم الكورية لأي مجال؟ اكتب كلمات مفتاحية" : isId ? "Untuk bidang apa kamu belajar? Tulis kata kunci" : de("What field are you studying for? Add keywords")}
                  </Label>
                  <Textarea
                    id="enroll-focus"
                    dir="auto"
                    rows={2}
                    maxLength={500}
                    value={studyFocus}
                    onChange={(e) => setStudyFocus(e.target.value)}
                    placeholder={isAr ? "مثال: سفر، شغل، طب، تجميل، دراما، TOPIK" : isId ? "Contoh: travel, kerja, medis, kecantikan, drama, TOPIK" : de("e.g. travel, work, medicine, beauty, K-drama, TOPIK")}
                  />
                  <p className="text-xs text-muted-foreground">
                    {isAr ? "عشان نجهز لك أنسب المواد." : isId ? "Supaya kami bisa menyiapkan materi yang paling cocok." : de("So we can prepare the best materials for you.")}
                  </p>
                </div>
              )}

              {/* Timezone */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2"><KloverIcon name="calendar-check" className="h-4 w-4" /> {t("enrollNow.timezone")}</Label>
                <Select value={timezone} onValueChange={(tz) => { setTimezone(tz); setUserTimezone(tz); }}>
                  <SelectTrigger aria-label={t("enrollNow.timezone")}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {(Intl as any).supportedValuesOf("timeZone").map((tz: string) => (
                      <SelectItem key={tz} value={tz}>{tz.replace(/_/g, " ")}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {classType === "group" && (
                <div className="space-y-2">
                  <Label>{isAr ? "لغة الشرح" : isId ? "Bahasa pengantar" : de("Class language")}</Label>
                  <div className="flex gap-2">
                    {(["arabic", "english"] as const).map((key) => (
                      <button
                        type="button"
                        key={key}
                        aria-pressed={groupLanguage === key}
                        onClick={() => { setGroupLanguage(key); setGroupLanguagePick(key); }}
                        className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring min-h-11 px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                          groupLanguage === key ? "border-primary bg-accent text-foreground" : "border-border text-foreground hover:border-primary/50"
                        }`}
                      >
                        {key === "arabic"
                          ? isAr ? "العربية" : isId ? "Arab" : de("Arabic")
                          : isAr ? "الإنجليزية" : isId ? "Inggris" : de("English")}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Preferred Days */}
              <div className="space-y-2">
                <Label>
                  {classType === "private"
                    ? isAr ? "مواعيد الحصة (ساعة لكل حصة)" : isId ? "Jadwal kelas (1 jam per kelas)" : de("Class days (each class is 1 hour)")
                    : t("enrollNow.preferredDay")}
                </Label>
                {classType === "private" && levelSlots.length > 0 && (
                  <p className="text-sm text-muted-foreground italic">
                    {isEgypt && !egyptCard
                      ? isAr
                        ? "الباقة تشمل يوماً واحداً في الأسبوع. كل يوم إضافي (اختياري) يُحسب بنفس سعر الباقة. المواعيد بتوقيتك."
                        : de("The package covers one day a week. Each extra day (optional) costs the package price again. Times are in your time zone.")
                      : isAr
                      ? "يلزم اختيار يوم واحد، ويمكن إضافة أيام أخرى في الأسبوع (اختياري) من نفس الباقة. المواعيد بتوقيتك."
                      : isId
                      ? "Pilih satu hari, lalu tambahkan hari lain dalam seminggu jika mau (opsional), dari paket yang sama. Waktu sesuai zonamu."
                      : de("Pick one day, and add more days a week if you like (optional), from the same package. Times are in your time zone.")}
                  </p>
                )}
                {weeklyDays > 1 && priced && (
                  <p className="text-sm font-semibold text-foreground">
                    {((total: string) => isAr
                      ? `كل يوم إضافي في الأسبوع يُحسب كباقة إضافية: ${total} مقابل ${totalClasses} حصة.`
                      : isId
                      ? `Setiap hari tambahan per minggu dihitung sebagai satu paket lagi: ${total} untuk ${totalClasses} kelas.`
                      : deT`Each extra weekly day is charged as another package: ${total} for ${totalClasses} classes.`)(
                      local(priced.amount * weeklyDays, currency) ?? money(priced.amount * weeklyDays, currency))}
                  </p>
                )}
                {classType === "private" && isEgypt && !egyptCard && privatePicks.length > 1 && priced && duration && (
                  <p className="rounded-lg border border-charcoal/20 bg-accent dark:bg-muted p-3 text-sm font-semibold" role="status">
                    {isAr
                      ? `الأيام الإضافية مدفوعة: ${priced.amount} + (${privatePicks.length - 1} × ${priced.amount}) = ${priced.amount * privatePicks.length} EGP مقابل ${4 * Number(duration) * privatePicks.length} حصة.`
                      : deT`Extra days are paid: ${priced.amount} + (${privatePicks.length - 1} × ${priced.amount}) = ${priced.amount * privatePicks.length} EGP for ${4 * Number(duration) * privatePicks.length} classes.`}
                  </p>
                )}
                {!selectedLevel ? (
                  <p className="text-sm text-muted-foreground italic">{t("enrollNow.selectLevelFirst")}</p>
                ) : slotsLoading ? (
                  <p className="text-sm text-muted-foreground italic" role="status">{t("enrollNow.loadingSlots")}</p>
                ) : levelSlots.length === 0 && classType === "private" ? (
                  <div className="space-y-3">
                    <div className="bg-accent dark:bg-muted border border-charcoal/20 dark:border-border rounded-lg p-3 text-sm text-charcoal dark:text-foreground">
                      {t("enrollNow.noPrivateDays")}
                    </div>
                    <a
                      href={`${WHATSAPP_BASE}?text=${encodeURIComponent(
                        isAr
                          ? `مرحبًا كلوفرز، أرغب في حصة خاصة${levelLabelAr ? ` في ${levelLabelAr}` : " في الكورية"}. لا تتوفر أيام للحصص الخاصة في الجدول الحالي، فهل يمكن ترتيب موعد مناسب؟`
                          : isId
                          ? `Hai Klovers, saya ingin kelas privat ${selectedLevel || "bahasa Korea"}. Jadwal saat ini belum ada hari untuk kelas privat, bisakah diatur waktu yang cocok?`
                          : `Hi Klovers, I'd like a private ${selectedLevel || "Korean"} class. The current schedule has no private days available yet, can we arrange a time?`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-klovers-green hover:bg-klovers-green/90 text-charcoal px-4 py-2 text-sm font-semibold transition-colors"
                    >
                      {isAr ? "التواصل عبر واتساب لترتيب موعد خاص" : isId ? "Hubungi kami di WhatsApp untuk atur waktu privat" : de("Contact us on WhatsApp to arrange a private time")}
                    </a>
                  </div>
                ) : levelSlots.length === 0 && groupLanguage === "english" ? (
                  <div className="space-y-3">
                    <div className="bg-accent dark:bg-muted border border-charcoal/20 dark:border-border rounded-lg p-3 text-sm text-charcoal dark:text-foreground">
                      {isAr
                        ? "لا توجد مجموعة بالإنجليزية في هذا المستوى حاليًا. الحصص الخاصة متاحة بالإنجليزية."
                        : isId
                        ? "Belum ada grup berbahasa Inggris di level ini. Kelas privat dalam bahasa Inggris tersedia."
                        : de("There is no group taught in English at this level yet. Private classes in English are open.")}
                    </div>
                    <Button type="button" size="sm" variant="outline" onClick={() => setClassType("private")}>
                      {isAr ? "عرض الحصص الخاصة" : isId ? "Lihat kelas privat" : de("See private classes")}
                    </Button>
                  </div>
                ) : levelSlots.length === 0 ? (
                  <div className="space-y-3">
                    <div className="bg-accent dark:bg-muted border border-charcoal/20 dark:border-border rounded-lg p-3 text-sm text-charcoal dark:text-foreground">
                      {t("enrollNow.noLiveSchedule")}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {DAY_NAMES.map((day, idx) => (
                        <button
                          type="button"
                          key={day}
                          onClick={() => toggleDay(day)}
                          className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                            preferredDays.includes(day)
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border text-foreground hover:border-primary/50"
                          }`}
                        >
                          {localDayNames[idx] ?? day}
                        </button>
                      ))}
                    </div>
                    <a
                      href={`${WHATSAPP_BASE}?text=${encodeURIComponent(
                        isAr
                          ? `مرحبًا كلوفرز، أرغب في طلب حصة${levelLabelAr ? ` في ${levelLabelAr}` : " في الكورية"}${preferredDays.length ? ` في أيام: ${preferredDays.map((d) => localDayNames[DAY_NAMES.indexOf(d)] ?? d).join("، ")}` : ""}. هذا الموعد غير متوفر في الجدول الحالي.`
                          : isId
                          ? `Hai Klovers, saya ingin minta kelas ${selectedLevel || "bahasa Korea"}${preferredDays.length ? ` pada hari: ${preferredDays.join(", ")}` : ""}. Jadwal saat ini belum ada waktu ini.`
                          : `Hi Klovers, I'd like to request a ${selectedLevel || "Korean"} class${preferredDays.length ? ` on ${preferredDays.join(", ")}` : ""}. The current schedule doesn't have this yet.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-md bg-klovers-green hover:bg-klovers-green/90 text-charcoal px-4 py-2 text-sm font-semibold transition-colors"
                    >
                      {isAr ? "أو التواصل عبر واتساب لإيجاد موعد مناسب" : isId ? "Atau hubungi kami di WhatsApp untuk cari waktu yang cocok" : de("Or contact us on WhatsApp to find a suitable time")}
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {levelSlots.map((slot) => {
                      const { day, time, seatsLeft, packageId } = slot;
                      const isFull = classType !== "private" && seatsLeft <= 0;
                      const dayIdx = DAY_NAMES.indexOf(day);
                      const translatedDay = dayIdx >= 0 ? (localDayNames[dayIdx] ?? day) : day;
                      // Private: several time buttons can share a day, so the
                      // exact slot (packageId) decides which one is selected.
                      // Group: still deduped to one button per day.
                      const isSelected = classType === "private" ? privatePicks.includes(packageId) : preferredDays.includes(day);
                      return (
                        <button
                          type="button"
                          key={packageId}
                          disabled={isFull}
                          onClick={() => !isFull && (classType === "private" ? selectPrivateSlot(slot) : toggleDay(day))}
                          className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background px-4 py-2 rounded-lg border-2 text-sm font-medium transition-all flex flex-col items-center gap-0.5 ${
                            isFull
                              ? "border-border opacity-50 cursor-not-allowed"
                              : isSelected
                                ? "border-primary bg-primary text-primary-foreground"
                                : "border-border text-foreground hover:border-primary/50"
                          }`}
                        >
                          <span className="font-semibold">{translatedDay}</span>
                          <span className={`text-xs ${isFull ? "text-destructive font-semibold" : isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                            {isFull ? t("enrollNow.full") : timeInPageLanguage(time)}
                          </span>
                          {classType === "private" && (
                            <span className={`text-xs ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                              {isAr ? "ساعة" : isId ? "1 jam" : de("1 hour")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {/* None of the offered days suits: don't dead-end, let her ask for another time. */}
                  <a
                    href={`${WHATSAPP_BASE}?text=${encodeURIComponent(
                      isAr
                        ? `مرحبًا كلوفرز، المواعيد المعروضة لا تناسبني${levelLabelAr ? ` في ${levelLabelAr}` : ""}${classType === "private" ? " (حصة خاصة)" : ""}. هل يمكن ترتيب موعد آخر؟ توقيتي: ${timezone}`
                        : isId
                        ? `Hai Klovers, waktu yang ditampilkan tidak cocok untuk saya${selectedLevel ? ` untuk ${selectedLevel}` : ""}${classType === "private" ? " (privat)" : ""}. Bisakah diatur waktu lain? Zona waktu saya: ${timezone}`
                        : `Hi Klovers, the times shown don't suit me${selectedLevel ? ` for ${selectedLevel}` : ""}${classType === "private" ? " (private)" : ""}. Can we arrange another time? My timezone: ${timezone}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sm font-medium text-foreground underline underline-offset-4 hover:opacity-80"
                  >
                    {isAr ? "لا تناسبك هذه المواعيد؟ يمكنك طلب موعد آخر عبر واتساب" : isId ? "Waktu ini tidak cocok? Minta waktu lain lewat WhatsApp" : de("These times don't suit you? Ask for another time on WhatsApp")}
                  </a>
                  {classType === "group" && (
                    <div className="rounded-lg bg-muted p-3 text-sm flex flex-wrap items-center justify-between gap-2">
                      <span className="text-muted-foreground">
                        {isAr
                          ? "تفضّل اختيار وقتك بنفسك؟ الحصص الخاصة تعرض كل الأوقات المتاحة."
                          : isId
                          ? "Ingin pilih waktu sendiri? Kelas privat menampilkan semua waktu yang tersedia."
                          : de("Prefer to pick your own time? Private classes show every open time.")}
                      </span>
                      <Button type="button" size="sm" variant="outline" onClick={() => setClassType("private")}>
                        {isAr ? "عرض الحصص الخاصة" : isId ? "Lihat kelas privat" : de("See private classes")}
                      </Button>
                    </div>
                  )}
                  </div>
                )}
              </div>

              <SuggestTime source="enroll" plan={classType === "private" && duration && selectedLevel
                ? { class_type: "private", duration, level: normalizeLevel(selectedLevel), country: resolvedCountry || selectedCountry, phone: phone.trim(), focus: studyFocus.trim() }
                : null} />

              <p className="text-xs text-muted-foreground text-center">
                {t("enrollNow.scheduleConfirmNote")}
              </p>

              <Button type="button" className="w-full" size="lg" disabled={!canProceedStep2} onClick={handleGoToStep3}>
                {t("enrollNow.next")} <ArrowRight className="ms-2 h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Button>
              {!canProceedStep2 && (
                <p className="text-xs text-muted-foreground text-center">
                  {!selectedLevel
                    ? t("enrollNow.selectLevelError")
                    : !phoneIsValid
                    ? (isAr ? "من فضلك أدخلي رقم واتساب صحيح." : isId ? "Mohon masukkan nomor WhatsApp yang valid." : de("Please enter a valid WhatsApp number."))
                    : preferredDays.length === 0
                    ? t("enrollNow.selectDayError")
                    : ""}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* STEP 4: Pay & Enroll (Step 3 removed — redundant with Step 2) */}
        {step === 4 && (
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setStep(2)} aria-label={isAr ? "العودة إلى الخطوة السابقة" : isId ? "Kembali ke langkah sebelumnya" : de("Back to previous step")}>
                  <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Button>
                <div>
                  <h1 className="text-2xl font-semibold leading-none tracking-tight">{t("enrollNow.reviewPay")}</h1>
                  <p className="text-muted-foreground text-sm">
                    {classType === "group" ? t("enrollNow.group") : t("enrollNow.private")} · {countryLabel(selectedCountry, isAr)}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Auth Gate: if not logged in, show sign-in CTA */}
              {!userId ? (
                <div className="text-center space-y-4 py-6">
                  <div className="w-16 h-16 mx-auto rounded-full bg-primary border border-charcoal/25 flex items-center justify-center">
                    <LogIn className="h-8 w-8 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">
                    {t("auth.signInToContinue")}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t("auth.bookingRequiresAccount")}
                  </p>
                  <Button
                    className="w-full"
                    onClick={() => {
                      saveDraft();
                      const returnUrl = buildReturnUrl(4);
                      nav(`/signup?redirect=${encodeURIComponent(returnUrl)}`);
                    }}
                  >
                    <LogIn className="mr-2 h-4 w-4" />
                    {t("auth.signInToContinue")}
                  </Button>
                </div>
              ) : (
                <>
                  {/* Authenticated user info */}
                  <div className="bg-muted rounded-lg p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary border border-charcoal/25 flex items-center justify-center">
                      {/* A member chip on a yellow disc: a photograph would lose its edge
                          here, and this renders at 20px whatever the source. */}
                      <KloverIcon name="badge-blossom" className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{name || email}</p>
                      <p className="text-xs text-muted-foreground">{email}</p>
                    </div>
                  </div>

              {/* Teacher card */}
              <div className="flex items-center gap-3 bg-muted/60 border border-border rounded-xl px-4 py-3">
                <div className="relative flex-shrink-0">
                  <img src={rehamPhoto} alt={isAr ? "المعلّمة ريهام" : isId ? "Guru Reham" : de("Teacher Reham")} className="w-11 h-11 rounded-full object-cover object-top" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground">{isAr ? "المعلّمة ريهام" : isId ? "Guru Reham" : de("Teacher Reham")} <span lang="ko">선생님</span> <span className="text-xs font-semibold text-charcoal bg-klovers-yellow border border-charcoal px-1.5 py-0.5 rounded-full ms-1">{isAr ? "خريجة الألسن" : isId ? "Lulusan Al-Alsun" : de("Al-Alsun graduate")}</span></p>
                  <p className="text-xs text-muted-foreground">{isAr ? `${toArabicDigits(TEACHING_YEARS_COUNT)} عامًا من التدريس · أكثر من ${toArabicDigits(STUDENTS_TAUGHT.replace("+", ""))} طالب · من الهانغول حتى المستوى السادس` : isId ? `${TEACHING_YEARS_COUNT}+ tahun · ${STUDENTS_TAUGHT} siswa diajar · Dari Hangul sampai Level 6` : deT`${TEACHING_YEARS_COUNT}+ years · ${STUDENTS_TAUGHT} students taught · Hangul to Level 6`}</p>
                </div>
              </div>

              {/* Price Summary */}
              {duration && originalPrice !== null && finalPrice !== null && (
                <div className="bg-muted rounded-lg p-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {classType === "group" ? t("enrollNow.group") : t("enrollNow.private")} · {monthsLabel(duration)} ({classesLabel(totalClasses)})
                    </span>
                    <span className={`font-bold text-foreground ${isFirstTime && payByCard ? "line-through text-muted-foreground" : ""}`}>
                      {money(originalPrice, currency)}
                    </span>
                  </div>

                  {isFirstTime && discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-primary">
                      <span>{t("enrollNow.firstTimeDiscount")}</span>
                      <span className="font-bold">-{money(discountAmount, currency)}</span>
                    </div>
                  )}

                  {promoApplied && promoDiscountAmount > 0 && (
                    <div className="flex justify-between text-sm font-semibold text-foreground">
                      <span className="flex items-center gap-1"><KloverIcon name="badge-blossom" className="h-3.5 w-3.5" /> {promoApplied.code}</span>
                      <span className="font-bold">-{money(promoDiscountAmount, currency)}</span>
                    </div>
                  )}

                  <div className="border-t border-border pt-2 flex justify-between">
                    <span className="font-semibold text-foreground">{t("enrollNow.total")}</span>
                    <span className="text-end">
                      <span className="block font-bold text-lg text-foreground">{local(finalPrice, currency) ?? money(finalPrice, currency)}</span>
                      {local(finalPrice, currency) && (
                        <span className="block text-xs text-muted-foreground">{chargedText({ amount: finalPrice, currency }, isAr, isId)}</span>
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{isAr ? `${classesAr(totalClasses)} مشمولة` : isId ? `${totalClasses} kelas termasuk` : `${totalClasses} ${t("enrollNow.classesIncluded")}`}</span>
                    <span>{isAr ? `${formatMoneyAr(finalPrice / totalClasses, currency)} للحصة` : isId ? `${formatMoney(finalPrice / totalClasses, currency)} per kelas` : `${formatMoney(finalPrice / totalClasses, currency)}${t("enrollNow.perClass")}`}</span>
                  </div>
                </div>
              )}

              {/* Promo Code */}
              <div className="space-y-1.5">
                {!promoApplied ? (
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <KloverIcon name="badge-blossom" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder={isAr ? "كود الخصم" : isId ? "Kode promo" : de("Promo code")}
                        aria-label={isAr ? "رمز الخصم" : isId ? "Kode promo" : de("Promo code")}
                        value={promoInput}
                        onChange={e => { setPromoInput(e.target.value.toUpperCase()); setPromoError(""); }}
                        onKeyDown={e => e.key === "Enter" && applyPromo()}
                        className="pl-9 uppercase placeholder:normal-case text-sm h-9"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 px-4 shrink-0"
                      onClick={applyPromo}
                      disabled={!promoInput.trim() || promoLoading}
                    >
                      {promoLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : (isAr ? "تطبيق" : isId ? "Terapkan" : de("Apply"))}
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-klovers-green border border-charcoal rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-charcoal" />
                      <span className="text-sm font-medium text-charcoal">
                        {isAr
                          ? `طُبّق الكود${promoApplied.discount_pct ? `: خصم ${toArabicDigits(promoApplied.discount_pct)}٪` : promoApplied.discount_flat ? `: خصم ${formatMoneyAr(promoApplied.discount_flat, currency)}` : ""}`
                          : isId
                          ? <>Kode {promoApplied.code} diterapkan!{promoApplied.discount_pct ? ` (diskon ${promoApplied.discount_pct}%)` : promoApplied.discount_flat ? ` (diskon ${formatMoney(promoApplied.discount_flat, currency)})` : ""}</>
                          : <>{promoApplied.code} applied!{promoApplied.discount_pct ? ` (${promoApplied.discount_pct}% off)` : promoApplied.discount_flat ? ` (${formatMoney(promoApplied.discount_flat, currency)} off)` : ""}</>}
                      </span>
                    </div>
                    <button
                      onClick={() => { setPromoApplied(null); setPromoInput(""); setPromoError(""); }}
                      className="text-xs text-muted-foreground hover:text-foreground underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      {isAr ? "إزالة" : isId ? "Hapus" : de("Remove")}
                    </button>
                  </div>
                )}
                {promoError && <p className="text-xs text-destructive">{promoError}</p>}
              </div>

              {/* Schedule Summary */}
              <div className="bg-muted rounded-lg p-4 space-y-1">
                <p className="text-sm font-medium text-foreground">{t("enrollNow.schedulePreferencesSummary")}</p>
                <p className="text-xs text-muted-foreground">{t("enrollNow.level")}: {summaryLevel}</p>
                <p className="text-xs text-muted-foreground">{t("enrollNow.days")}: {summaryDays}</p>
                <p className="text-xs text-muted-foreground">{t("enrollNow.timezone")}: <span dir="ltr">{timezone.replace(/_/g, " ")}</span></p>
              </div>

              {/* Egypt payment method selector */}
              {isEgypt && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-foreground">{isAr ? "طريقة الدفع" : isId ? "Metode pembayaran" : de("Payment method")}</p>
                  <div className="grid gap-2 [&>*:nth-child(1):last-child]:col-span-2 grid-cols-2">
                    {[
                      { value: "instapay",      label: isAr ? "إنستا باي" : de("InstaPay") },
                      ...(CLASS_CARD_PAYMENT ? [{ value: "card", label: isAr ? "بطاقة (Visa / Mastercard)" : isId ? "Kartu (Visa / Mastercard)" : de("Card (Visa / Mastercard)") }] : []),
                    ].map((m) => (
                      <button
                        key={m.value}
                        type="button"
                        onClick={() => setEgyptPaymentMethod(m.value)}
                        className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-xs font-medium transition-all ${
                          egyptPaymentMethod === m.value
                            ? "border-primary bg-primary/10 text-foreground"
                            : "border-border bg-muted/40 text-muted-foreground hover:border-foreground/30"
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                  {!egyptPaymentMethod && (
                    <p className="text-xs font-medium text-foreground">{isAr ? "اختيار طريقة الدفع للمتابعة" : isId ? "Pilih metode pembayaran untuk melanjutkan" : de("Please select a payment method to continue")}</p>
                  )}
                </div>
              )}

              {!(bankOnly && canBookLater) && <Button
                type="button"
                className="w-full"
                size="lg"
                disabled={!duration || loading || (isEgypt && !egyptPaymentMethod)}
                onClick={handlePay}
              >
                {bankOnly ? (isAr ? "إكمال بيانات الحجز" : isId ? "Lengkapi data pemesanan" : de("Complete your booking details")) : loading ? (!payByCard ? t("enrollNow.creatingOrder") : t("enrollNow.redirectingPayment")) : !payByCard ? (
                  <>
                    <KloverIcon name="badge-blossom" className="mr-2 h-4 w-4" />
                    {t("enrollNow.confirmOrder")} ({finalPrice !== null ? money(finalPrice, currency) : "—"})
                  </>
                ) : (
                  <>
                    <CreditCard className="mr-2 h-4 w-4" />
                    {t("enrollNow.payNow")} {finalPrice !== null ? money(finalPrice, currency) : "—"} {t("enrollNow.now")}
                  </>
                )}
              </Button>}

              {payByCard && canBookLater && (
                <PayLaterCard
                  isGroup={classType === "group"}
                  bank={bankOnly}
                  onBook={bankOnly ? () => {
                    submitLead();
                    const contact = { ...(resolvedCountry ? { country: resolvedCountry } : {}), ...(phone.trim() ? { phone: phone.trim() } : {}) };
                    if (userId && Object.keys(contact).length) supabase.from("profiles").update(contact).eq("user_id", userId).then(() => {});
                    track.initiateCheckout({ value: finalPrice ?? 0, currency });
                  } : undefined}
                  booking={() => ({
                    plan_type: classType,
                    duration,
                    amount: finalPrice,
                    weekly_days: weeklyDays,
                    currency,
                    level: normalizeLevel(selectedLevel),
                    package_id: selectedPackageId && !isPreferenceSlot(selectedPackageId) ? selectedPackageId : null,
                    preferred_day: preferredDays[0],
                    preferred_time: chosenTime(),
                    timezone,
                    study_focus: studyFocus,
                    return_url: buildReturnUrl(4),
                  })}
                />
              )}

              <p className="text-xs text-center text-muted-foreground">
                {!payByCard
                  ? t("enrollNow.redirectReceipt")
                  : bankOnly
                    ? (isAr ? "لا يوجد دفع الآن. بعد التحويل يُرفع الإيصال ويُفعَّل التسجيل بعد المراجعة." : isId ? "Tidak ada pembayaran sekarang. Setelah transfer, unggah buktinya dan kami aktifkan setelah dicek." : de("Nothing to pay now. After the transfer you upload the receipt, and we activate your place once we have checked it."))
                  : userId
                    ? t("enrollNow.securePaymentSignedIn")
                    : t("enrollNow.securePayment")}
              </p>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                {(isAr
                  ? [{ label: "دفع آمن" }, { label: "دفع لمرة واحدة" }, { label: "دعم عبر واتساب" }]
                  : isId
                  ? [{ label: "Aman" }, { label: "Pembayaran sekali" }, { label: "Dukungan WhatsApp" }]
                  : [{ label: "Secure" }, { label: "One-time payment" }, { label: "WhatsApp support" }]
                ).map(({ label }) => (
                  <div key={label} className="flex flex-col items-center gap-1 bg-muted/50 rounded-lg p-2">
                    <span className="text-[10px] text-muted-foreground font-medium text-center">{label}</span>
                  </div>
                ))}
              </div>

              {/* What happens next */}
              <div className="border border-border rounded-xl p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground text-center">{isAr ? "ماذا بعد الدفع؟" : isId ? "Apa yang terjadi selanjutnya?" : de("What happens next?")}</p>
                {[
                  { step: "1", icon: "game-checklist-pencil" as const, title: isAr ? "تأكيد الدفع" : isId ? "Pembayaran dikonfirmasi" : de("Payment confirmed"), desc: isAr ? "يصل إيصال الدفع بالبريد الإلكتروني." : isId ? "Kamu akan menerima tanda terima lewat email." : de("You get an email receipt.") },
                  { step: "2", icon: "calendar-check" as const, title: isAr ? "تحديد الموعد" : isId ? "Jadwal disesuaikan" : de("Schedule matched"), desc: isAr ? "نؤكد موعد الحصة المناسب." : isId ? "Kami konfirmasi jadwal kelasmu." : de("We confirm your class slot.") },
                  { step: "3", icon: "chat-annyeonghaseyo" as const, title: isAr ? "الحصة الأولى!" : isId ? "Kelas pertama!" : de("First class!"), desc: isAr ? "يصل رابط الحصة، والتعلّم يبدأ." : isId ? "Kami kirim link kelasmu. Saatnya belajar!" : de("We send your meeting link. Time to learn!") },
                ].map(({ step: s, icon, title, desc }) => (
                  <div key={s} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-full bg-primary border border-charcoal/25 flex items-center justify-center flex-shrink-0 text-sm font-bold text-primary-foreground">{s}</div>
                    <div>
                      <p className="flex items-center gap-2 text-sm font-semibold text-foreground"><KloverIcon name={icon} className="h-7 w-7" />{title}</p>
                      <p className="text-xs text-muted-foreground">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* WhatsApp help: the sticky pill below is the single entry point (audit, 6 Oct 2026) */}
                </>
              )}
            </CardContent>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default EnrollNowPage;
