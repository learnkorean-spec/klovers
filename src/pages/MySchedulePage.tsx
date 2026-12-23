import SuggestTime from "@/components/SuggestTime";
import { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SchedulePicker from "@/components/SchedulePicker";
import { ArrowLeft, CalendarDays, AlertTriangle, CheckCircle2, Loader2, RefreshCw, ArrowRight } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { getLevelShortLabel } from "@/constants/levels";
import { useLanguage } from "@/contexts/LanguageContext";
import KloverIcon from "@/components/KloverIcon";

const DAY_NAMES_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY_NAMES_AR = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// Arabic city names for the time zones students and the teacher actually use.
// Anything not listed falls back to the browser's own Arabic zone name, so an
// Arabic page never shows a raw "Asia/Bangkok" id.
const TZ_CITY_AR: Record<string, string> = {
  "Africa/Cairo": "القاهرة", "Asia/Bangkok": "بانكوك", "Asia/Ho_Chi_Minh": "هو تشي منه",
  "Asia/Riyadh": "الرياض", "Asia/Dubai": "دبي", "Asia/Kuwait": "الكويت", "Asia/Qatar": "الدوحة",
  "Asia/Bahrain": "البحرين", "Asia/Muscat": "مسقط", "Asia/Amman": "عمّان", "Asia/Baghdad": "بغداد",
  "Asia/Beirut": "بيروت", "Asia/Damascus": "دمشق", "Africa/Casablanca": "الدار البيضاء",
  "Africa/Tunis": "تونس", "Africa/Algiers": "الجزائر", "Africa/Tripoli": "طرابلس",
  "Africa/Khartoum": "الخرطوم", "Asia/Seoul": "سول", "Asia/Kuala_Lumpur": "كوالالمبور",
  "Europe/London": "لندن", "Europe/Paris": "باريس", "Europe/Berlin": "برلين",
  "America/New_York": "نيويورك", "America/Chicago": "شيكاغو", "America/Los_Angeles": "لوس أنجلوس",
};

function tzLabel(tz: string, language: string): string {
  if (!tz) return "";
  if (language === "ar") {
    if (TZ_CITY_AR[tz]) return `توقيت ${TZ_CITY_AR[tz]}`;
    try {
      const name = new Intl.DateTimeFormat("ar", { timeZone: tz, timeZoneName: "longGeneric" })
        .formatToParts(new Date()).find((x) => x.type === "timeZoneName")?.value;
      if (name) return name;
    } catch { /* fall through */ }
    return "التوقيت المحلي";
  }
  return `${tz.split("/").pop()!.replace(/_/g, " ")} time`;
}

// "11:00 PM" -> "11:00 م" on the Arabic page.
function localClock(clock: string, language: string): string {
  if (language !== "ar") return clock;
  return clock.replace(/\s*AM$/i, " ص").replace(/\s*PM$/i, " م");
}

// Copy for holding a seat, kept beside DAY_NAMES_AR/EN for the same reason they
// are here: a handful of strings only this page says. group_full and
// paid_elsewhere are spelled exactly as hold_my_seat raises them.
const HOLD_COPY_EN = {
  holdMyPlace: "Hold my place, pay later",
  placeHeld: "Your place is held",
  placeHeldDesc: "You have a seat in {group}. Pay for it whenever you're ready.",
  placeHeldNoLinkDesc: "You have a seat in {group}. Pay for it whenever you're ready, the joining link will follow.",
  couldNotHold: "Couldn't hold your place",
  group_full: "This class time is full. Pick the other day for your level.",
  paid_elsewhere: "You have already paid for a different class time. Message us and we will move you.",
  changeToThis: "Change to this class",
  requestSent: "Change request sent",
  requestSentDesc: "Your current class stays until we approve the change. Your remaining classes move with you.",
  requestPending: "Waiting for approval to move to:",
  other_level: "You can only move to another time of your current level. Message us for a level change.",
};

const HOLD_COPY_AR = {
  holdMyPlace: "حجز المقعد والدفع لاحقًا",
  placeHeld: "تم حجز المقعد",
  placeHeldDesc: "المقعد محجوز في {group}، ويمكن الدفع في أي وقت مناسب.",
  placeHeldNoLinkDesc: "المقعد محجوز في {group}، ويمكن الدفع في أي وقت مناسب، وسيصل رابط الدخول لاحقًا.",
  couldNotHold: "تعذّر حجز المقعد",
  group_full: "هذا الموعد مكتمل. يمكن اختيار اليوم الآخر المتاح للمستوى نفسه.",
  paid_elsewhere: "تم الدفع بالفعل لموعد آخر. يمكن مراسلتنا لنقل الحجز.",
  changeToThis: "الانتقال إلى هذا الموعد",
  requestSent: "تم إرسال طلب التغيير",
  requestSentDesc: "يبقى موعدك الحالي حتى تتم الموافقة، وتنتقل حصصك المتبقية معك.",
  requestPending: "في انتظار الموافقة على الانتقال إلى:",
  other_level: "يمكن الانتقال إلى موعد آخر من نفس المستوى فقط. لتغيير المستوى راسلينا.",
};

import { formatTime, convertSlotToTimezone } from "@/lib/admin-utils";
import { getUserTimezone } from "@/lib/viewerTimezone";

interface PackageDetails {
  id: string;
  level: string;
  day_of_week: number;
  start_time: string;
  duration_min: number;
  timezone: string;
  capacity: number;
}

interface GroupInfo {
  id: string;
  name: string;
  next_session?: string | null;
}

interface AlternativePkg {
  id: string;
  level: string;
  day_of_week: number;
  start_time: string;
  duration_min: number;
  timezone: string;
  capacity: number;
  seats_left: number;
}

const MySchedulePage = () => {
  const { t, language } = useLanguage();
  const DAY_NAMES = language === "ar" ? DAY_NAMES_AR : DAY_NAMES_EN;
  const HOLD_COPY = language === "ar" ? HOLD_COPY_AR : HOLD_COPY_EN;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userLevel, setUserLevel] = useState("");
  const [userTimezone, setUserTimezone] = useState(Intl.DateTimeFormat().resolvedOptions().timeZone);

  // Preference
  const [preference, setPreference] = useState<{ package_id: string | null; level: string } | null>(null);
  const [packageDetails, setPackageDetails] = useState<PackageDetails | null>(null);

  // Assignment
  const [isPaid, setIsPaid] = useState(false);
  const [assignmentStatus, setAssignmentStatus] = useState<"pending" | "assigned" | "waitlisted" | "none">("none");
  const [groupInfo, setGroupInfo] = useState<GroupInfo | null>(null);

  // Alternatives (waitlist state)
  const [alternatives, setAlternatives] = useState<AlternativePkg[]>([]);
  const [assigning, setAssigning] = useState(false);

  // Change schedule modal
  const [showPicker, setShowPicker] = useState(false);
  const [selectedCourseType, setSelectedCourseType] = useState<"group" | "private" | null>(null);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [selectedPackageLabel, setSelectedPackageLabel] = useState<string>("");
  const [pendingChange, setPendingChange] = useState<PackageDetails | null>(null);
  const [paidLevel, setPaidLevel] = useState("");
  const [paidClassLanguage, setPaidClassLanguage] = useState<"arabic" | "english">();
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/login"); return; }
      setUserId(session.user.id);

      // Which level this page filters the packages by.
      //
      // `course_level_key` is the machine-set column: the placement test writes
      // it, and it is the only one of the two that has been measured.
      // `profiles.level` is the learner's own guess at signup and is kept only
      // as a fallback for a student who never sat the test -- reading it first,
      // as this page did, showed a placed student the packages for a level she
      // guessed at before she knew. checklistEngine.ts already reads them in
      // this order; so does this page now.
      const { data: profile } = await supabase.from("profiles").select("course_level_key, level, country").eq("user_id", session.user.id).maybeSingle();
      const level = (profile as any)?.course_level_key || (profile as any)?.level || "";
      setUserLevel(level);

      const { data: enr } = await supabase.from("enrollments").select("timezone, package_id").eq("user_id", session.user.id).eq("approval_status", "APPROVED").eq("payment_status", "PAID").order("created_at", { ascending: false }).limit(1).maybeSingle();
      setIsPaid(!!enr);
      if ((enr as any)?.timezone) setUserTimezone((enr as any).timezone);

      // A paid student moves between times of the level she paid for.
      if ((enr as any)?.package_id) {
        const { data: paidPkg } = await (supabase as any).from("schedule_packages").select("level, class_language").eq("id", (enr as any).package_id).maybeSingle();
        setPaidLevel(paidPkg?.level || "");
        setPaidClassLanguage(paidPkg?.class_language);
      }
      const { data: change, error: changeErr } = await (supabase as any).from("class_change_requests").select("to_package_id").eq("user_id", session.user.id).eq("status", "pending").maybeSingle(); if (changeErr) console.error("[MySchedulePage] change:", changeErr);
      if (change) {
        const { data: toPkg, error: toPkgErr } = await (supabase as any).from("schedule_packages").select("*").eq("id", change.to_package_id).maybeSingle(); if (toPkgErr) console.error("[MySchedulePage] toPkg:", toPkgErr);
        setPendingChange(toPkg || null);
      }

      // Load package preference
      const { data: pref } = await (supabase as any).from("student_package_preferences").select("package_id, level").eq("user_id", session.user.id).maybeSingle();
      setPreference(pref || null);

      if (pref?.package_id) {
        const { data: pkg } = await (supabase as any).from("schedule_packages").select("*").eq("id", pref.package_id).maybeSingle();
        setPackageDetails(pkg || null);
      }

      // Check group membership
      const { data: groups } = await (supabase as any).from("pkg_groups").select("id, name, package_id");
      const groupIds = (groups || []).map((g: any) => g.id);
      if (groupIds.length > 0) {
        const { data: membership } = await (supabase as any).from("pkg_group_members").select("group_id, member_status").eq("user_id", session.user.id).in("group_id", groupIds).maybeSingle();
        if (membership) {
          const grp = (groups || []).find((g: any) => g.id === (membership as any).group_id);
          if ((membership as any).member_status === "active") {
            setAssignmentStatus("assigned");
            if (grp) {
              // Fetch next session
              const { data: sessions } = await (supabase as any)
                .from("pkg_group_sessions")
                .select("session_date")
                .eq("group_id", grp.id)
                .gte("session_date", new Date().toISOString().slice(0, 10))
                .order("session_date")
                .limit(1)
                .maybeSingle();
              setGroupInfo({ id: grp.id, name: grp.name, next_session: (sessions as any)?.session_date || null });
            }
          } else if ((membership as any).member_status === "waitlist") {
            setAssignmentStatus("waitlisted");
            if (grp) setGroupInfo({ id: grp.id, name: grp.name });
            // Load alternatives
            if (level) {
              const { data: allPkgs } = await (supabase as any).from("schedule_packages").select("*").eq("is_active", true).eq("level", level);
              const pkgIds2 = (allPkgs || []).map((p: any) => p.id);
              const pkgCount: Record<string, number> = {};
              if (pkgIds2.length > 0) {
                const { data: gs } = await (supabase as any).from("pkg_groups").select("id, package_id").in("package_id", pkgIds2);
                const gIds2 = (gs || []).map((g: any) => g.id);
                const gPkg: Record<string, string> = {};
                (gs || []).forEach((g: any) => { gPkg[g.id] = g.package_id; });
                if (gIds2.length > 0) {
                  const { data: mems } = await (supabase as any).from("pkg_group_members").select("group_id, member_status").in("group_id", gIds2).eq("member_status", "active");
                  (mems || []).forEach((m: any) => {
                    const pid = gPkg[m.group_id];
                    if (pid) pkgCount[pid] = (pkgCount[pid] || 0) + 1;
                  });
                }
              }
              const alts: AlternativePkg[] = (allPkgs || [])
                .filter((p: any) => p.id !== pref?.package_id && p.class_language === ((allPkgs || []).find((x: any) => x.id === pref?.package_id)?.class_language ?? p.class_language))
                .map((p: any) => ({ ...p, seats_left: Math.max(0, p.capacity - (pkgCount[p.id] || 0)) }))
                .filter((p: AlternativePkg) => p.seats_left > 0)
                .sort((a: AlternativePkg, b: AlternativePkg) => Math.abs(parseInt(a.start_time) - 18) - Math.abs(parseInt(b.start_time) - 18));
              setAlternatives(alts);
            }
          } else {
            setAssignmentStatus("pending");
          }
        } else {
          setAssignmentStatus(pref?.package_id ? "pending" : "none");
        }
      } else {
        setAssignmentStatus(pref?.package_id ? "pending" : "none");
      }

      setLoading(false);

      // "Change my class" on the dashboard lands here with ?change=1.
      if (new URLSearchParams(window.location.search).get("change") === "1") {
        setShowPicker(true);
        setSelectedCourseType("group");
        window.history.replaceState({}, "", window.location.pathname);
      }

      // Auto-open picker if redirected from email
      const autoOpen = new URLSearchParams(window.location.search).get("autoOpen");
      if (autoOpen === "private" || autoOpen === "group") {
        setShowPicker(true);
        setSelectedCourseType(autoOpen);
        // Clear param to prevent re-trigger on refresh
        const url = new URL(window.location.href);
        url.searchParams.delete("autoOpen");
        window.history.replaceState({}, "", url.pathname);
      }
      } catch (err) {
        setFetchError(err instanceof Error ? err.message : t("mySchedule.loadFailedFallback"));
        setLoading(false);
      }
    };
    load();
  }, [navigate]);

  const handlePickerSelect = (pkgId: string, label: string) => {
    setSelectedPackageId(pkgId || null);
    setSelectedPackageLabel(label);
  };

  const handleConfirmChange = async () => {
    if (!selectedPackageId || !userId) return;
    setAssigning(true);

    // One call: the server decides whether she moves now (unpaid seat) or
    // files a request (paid seat), and writes the admin notice either way.
    const { data: held, error } = await (supabase as any).rpc("change_my_class", { _package_id: selectedPackageId });

    if (error) {
      const description =
        error.message === "group_full"
          ? HOLD_COPY.group_full
          : error.message === "other_level"
            ? HOLD_COPY.other_level
            : error.message === "paid_elsewhere"
              ? HOLD_COPY.paid_elsewhere
              : error.message;
      toast({ variant: "destructive", title: HOLD_COPY.couldNotHold, description });
      setAssigning(false);
      return;
    }

    if ((held as any)?.status === "requested") {
      toast({ title: HOLD_COPY.requestSent, description: HOLD_COPY.requestSentDesc });
      setShowPicker(false);
      setAssigning(false);
      window.setTimeout(() => window.location.reload(), 2500);
      return;
    }

    const groupName = (held as any)?.group_name || selectedPackageLabel;
    toast({
      title: HOLD_COPY.placeHeld,
      description: ((held as any)?.has_link === false
        ? HOLD_COPY.placeHeldNoLinkDesc
        : HOLD_COPY.placeHeldDesc
      ).replace("{group}", groupName),
    });
    setShowPicker(false);
    setAssigning(false);
    window.location.reload();
  };

  const handleAssignToAlternative = async (pkg: AlternativePkg) => {
    if (!userId) return;
    setAssigning(true);
    await (supabase as any).from("student_package_preferences").upsert(
      { user_id: userId, package_id: pkg.id, level: userLevel, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
    const { data: enr } = await supabase.from("enrollments").select("id").eq("user_id", userId).eq("approval_status", "APPROVED").eq("payment_status", "PAID").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (enr) {
      await (supabase as any).rpc("assign_student_to_pkg_group", { _user_id: userId, _enrollment_id: (enr as any).id });
    }
    const altInfo = `${getLevelShortLabel(pkg.level)} ${DAY_NAMES[pkg.day_of_week]} ${formatTime(pkg.start_time)}`;
    await (supabase as any).from("admin_notifications").insert({
      message: t("mySchedule.waitlistMovedAdminMsg").replace("{info}", altInfo),
      type: "STUDENT_CHANGED_SLOT",
      related_user_id: userId,
    });
    toast({ title: t("mySchedule.movedToAlternative") });
    setAssigning(false);
    window.location.reload();
  };

  if (fetchError) {
    return (
      <div className="min-h-screen">
        <Header />
        <main id="main-content" className="pt-24 flex items-center justify-center px-4">
          <div className="text-center space-y-3 max-w-sm">
            <AlertTriangle className="h-10 w-10 mx-auto text-destructive" />
            <h2 className="font-semibold text-foreground">{t("mySchedule.couldNotLoadTitle")}</h2>
            <p className="text-sm text-muted-foreground">{fetchError}</p>
            <Button onClick={() => window.location.reload()}>{t("mySchedule.refresh")}</Button>
          </div>
        </main>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <Header />
        <main id="main-content" className="pt-24 flex items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <main id="main-content" className="pt-24 pb-16 px-4">
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="h-4 w-4 mr-1" /> {t("mySchedule.dashboardLink")}
            </Button>
            <h1 className="text-2xl font-bold text-foreground">{t("mySchedule.title")}</h1>
          </div>

          {/* World mode: the weekly class is a table at the Conversation Café (lead: the two learners). Kept short so the schedule stays above the fold. */}
          <div className="relative aspect-[16/7] max-h-80 overflow-hidden rounded-2xl border border-border bg-ivory dark:bg-card">
            <img
              src="/assets/cluby/cafe.webp"
              alt={language === "ar" ? "مقهى المحادثة في عالم كلوفرز" : "The Conversation Café in the Klovers world"}
              width={1200}
              height={800}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-charcoal/85 via-charcoal/50 to-transparent rtl:bg-gradient-to-l" />
            <div className="relative max-w-xs p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-klovers-yellow">{language === "ar" ? "مقهى المحادثة" : "Conversation Café"}</p>
              <p className="mt-1 text-sm leading-snug text-white">
                {language === "ar" ? "كل أسبوع تُحجز طاولة لكل مجموعة، وهنا يظهر الموعد." : "Each week a table is kept for every group. The time is right here."}
              </p>
            </div>
          </div>

          {/* Package Details */}
          {packageDetails ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <KloverIcon name="calendar-blossom" className="h-7 w-7" /> {t("mySchedule.selectedPackage")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {(() => {
                  const uTz = getUserTimezone();
                  const lcl = convertSlotToTimezone(packageDetails.day_of_week, packageDetails.start_time, packageDetails.timezone, uTz);
                  const dayName = DAY_NAMES[lcl.dayIndex] ?? DAY_NAMES[packageDetails.day_of_week];
                  const sameZone = packageDetails.timezone === uTz;
                  return (
                <div className="flex flex-wrap gap-3 items-center">
                  <Badge variant="outline" className="text-sm">{getLevelShortLabel(packageDetails.level, language)}</Badge>
                  <span className="text-sm text-foreground font-medium">{dayName}</span>
                  <span className="text-sm text-muted-foreground">
                    <bdi>{localClock(lcl.timeFormatted, language)}</bdi> · <bdi>{packageDetails.duration_min} {t("mySchedule.minutes")}</bdi>
                  </span>
                  <span className="text-xs text-muted-foreground">{tzLabel(uTz, language)}</span>
                  {!sameZone && (
                    <span className="text-[11px] text-muted-foreground/70 basis-full">
                      {t("mySchedule.classTimeIn").replace("{tz}", tzLabel(packageDetails.timezone, language))} {DAY_NAMES[packageDetails.day_of_week]} <bdi>{localClock(formatTime(packageDetails.start_time), language)}</bdi>
                    </span>
                  )}
                </div>
                  );
                })()}
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-klovers-yellow bg-klovers-yellow/10 dark:bg-card">
              <CardContent className="pt-6 text-center space-y-4">
                <AlertTriangle className="h-10 w-10 mx-auto text-charcoal dark:text-klovers-yellow" />
                <h2 className="text-lg font-semibold text-foreground">{t("mySchedule.chooseScheduleTitle")}</h2>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                  {t("mySchedule.chooseScheduleDesc")}
                </p>
                <Button size="lg" onClick={() => setShowPicker(true)}>
                  <CalendarDays className="h-4 w-4 mr-2" /> {t("mySchedule.pickDayTime")}
                </Button>
              </CardContent>
            </Card>
          )}

          {pendingChange && (() => {
            const tz = getUserTimezone();
            const l = convertSlotToTimezone(pendingChange.day_of_week, pendingChange.start_time, pendingChange.timezone, tz);
            return (
              <Card className="border-2 border-klovers-yellow" role="status">
                <CardContent className="pt-6 text-sm text-foreground">
                  {HOLD_COPY.requestPending} <strong>{DAY_NAMES[l.dayIndex] ?? DAY_NAMES[pendingChange.day_of_week]} · <bdi>{localClock(l.timeFormatted, language)}</bdi></strong> ({tzLabel(tz, language)})
                </CardContent>
              </Card>
            );
          })()}

          {/* Assignment Status */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <KloverIcon name="calendar-check" className="h-7 w-7" /> {t("mySchedule.assignmentStatus")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {assignmentStatus === "assigned" && groupInfo && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-foreground">{t("mySchedule.assignedTo")} <span className="text-primary">{groupInfo.name}</span></p>
                    {groupInfo.next_session ? (
                      <p className="text-sm text-muted-foreground mt-1">{t("mySchedule.nextSession")} <strong>{groupInfo.next_session}</strong></p>
                    ) : (
                      <p className="text-sm text-muted-foreground mt-1">{t("mySchedule.noUpcomingSessions")}</p>
                    )}
                  </div>
                </div>
              )}

              {assignmentStatus === "pending" && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/20">
                  <KloverIcon name="klobi-reading" className="h-10 w-10" />
                  <div>
                    <p className="font-medium text-foreground">{t("mySchedule.awaitingAssignment")}</p>
                    <p className="text-sm text-muted-foreground mt-1">{t(isPaid ? "mySchedule.awaitingDesc" : "mySchedule.awaitingDescUnpaid")}</p>
                  </div>
                </div>
              )}

              {assignmentStatus === "waitlisted" && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                    <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-foreground">{t("mySchedule.waitlisted")}</p>
                      <p className="text-sm text-muted-foreground mt-1">{t("mySchedule.waitlistDesc")}</p>
                    </div>
                  </div>
                  {alternatives.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-foreground">{t("mySchedule.availableAlternatives")}</p>
                      {alternatives.map((alt) => {
                        const aTz = getUserTimezone();
                        const aLcl = convertSlotToTimezone(alt.day_of_week, alt.start_time, alt.timezone, aTz);
                        return (
                        <div key={alt.id} className="flex items-center justify-between p-3 rounded-lg border bg-muted/30">
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {DAY_NAMES[aLcl.dayIndex] ?? DAY_NAMES[alt.day_of_week]} · <bdi>{localClock(aLcl.timeFormatted, language)}</bdi>
                            </p>
                            <p className="text-xs text-muted-foreground"><bdi>{alt.duration_min} {t("mySchedule.minutes")}</bdi> · {tzLabel(aTz, language)} · {alt.seats_left} {t("mySchedule.seatsLeft")}</p>
                          </div>
                          <Button size="sm" disabled={assigning} onClick={() => handleAssignToAlternative(alt)}>
                            {assigning ? <Loader2 className="h-4 w-4 animate-spin" /> : <><ArrowRight className="h-4 w-4 mr-1" /> {t("mySchedule.choose")}</>}
                          </Button>
                        </div>
                        );
                      })}
                    </div>
                  )}
                  {alternatives.length === 0 && (
                    <p className="text-sm text-muted-foreground">{t("mySchedule.noAlternatives")}</p>
                  )}
                </div>
              )}

              {assignmentStatus === "none" && (
                <p className="text-sm text-muted-foreground">{t("mySchedule.notSelectedYet")}</p>
              )}
            </CardContent>
          </Card>

          <SuggestTime source="my_schedule" />

          {/* Change Schedule Button */}
          {packageDetails && (
            <Button variant="outline" onClick={() => setShowPicker(true)} className="w-full">
              <RefreshCw className="h-4 w-4 mr-2" /> {t("mySchedule.changeSchedule")}
            </Button>
          )}
        </div>
      </main>
      <Footer />

      {/* Schedule Picker Modal */}
      <Dialog open={showPicker} onOpenChange={(open) => { setShowPicker(open); if (!open) { setSelectedCourseType(null); setSelectedPackageId(null); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{packageDetails ? t("mySchedule.changeSchedule") : t("mySchedule.modalChooseSchedule")}</DialogTitle>
            <DialogDescription>
              {!selectedCourseType
                ? t("mySchedule.modalChooseType")
                : t("mySchedule.modalSelectSlot")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {!selectedCourseType ? (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedCourseType("group")}
                  className="p-6 rounded-lg border-2 border-border hover:border-primary hover:bg-accent transition-all text-center space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <KloverIcon name="student-girl-heart" className="h-12 w-12 mx-auto" />
                  <p className="font-semibold text-foreground">{t("mySchedule.groupClass")}</p>
                  <p className="text-xs text-muted-foreground">{t("mySchedule.groupClassDesc")}</p>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCourseType("private")}
                  className="p-6 rounded-lg border-2 border-border hover:border-primary hover:bg-accent transition-all text-center space-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <KloverIcon name="klobi-headphones" className="h-12 w-12 mx-auto" />
                  <p className="font-semibold text-foreground">{t("mySchedule.privateClass")}</p>
                  <p className="text-xs text-muted-foreground">{t("mySchedule.privateClassDesc")}</p>
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => { setSelectedCourseType(null); setSelectedPackageId(null); }}>
                    <ArrowLeft className="h-4 w-4 mr-1" /> {t("mySchedule.backBtn")}
                  </Button>
                  <Badge variant="outline">{selectedCourseType === "group" ? t("mySchedule.group") : t("mySchedule.private")}</Badge>
                </div>
                <SchedulePicker
                  courseType={selectedCourseType}
                  userTimezone={userTimezone}
                  selectedLevel={paidLevel || userLevel}
                  classLanguage={paidClassLanguage ?? (packageDetails as any)?.class_language ?? (language === "ar" ? "arabic" : "english")}
                  onSelect={handlePickerSelect}
                />
                <SuggestTime source="change_class" />
                {selectedPackageId && (
                  <Button className="w-full" disabled={assigning} onClick={handleConfirmChange}>
                    {assigning ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    {isPaid ? HOLD_COPY.changeToThis : HOLD_COPY.holdMyPlace}
                  </Button>
                )}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MySchedulePage;
