import { useState, useEffect, useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Clock, Users, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { fetchPrivateAvailability, type PrivateSlotOption } from "@/lib/privateAvailability";
import { toast } from "@/hooks/use-toast";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface SchedulePackage {
  id: string;
  level: string;
  day_of_week: number;
  start_time: string;
  duration_min: number;
  timezone: string;
  capacity: number;
  is_active: boolean;
  seats_left: number;
  /** Group already has someone but is short of its minimum to start: show first. */
  priority?: boolean;
  /** How many more students the group needs before it can start. */
  needs_more?: number;
}

interface SchedulePickerProps {
  courseType: "group" | "private";
  userTimezone: string;
  onSelect: (packageId: string, label: string) => void;
  selectedGroupId?: string | null;
  selectedLevel?: string;
  /** Only group times taught in this language. */
  classLanguage?: "arabic" | "english";
}

import { formatTime, convertSlotToTimezone } from "@/lib/admin-utils";

function timeDiffMinutes(timeStr: string, targetHour: number): number {
  const [h, m] = timeStr.split(":").map(Number);
  return Math.abs((h * 60 + (m || 0)) - targetHour * 60);
}

const SchedulePicker = ({
  courseType,
  userTimezone,
  onSelect,
  selectedGroupId,
  selectedLevel,
  classLanguage,
}: SchedulePickerProps) => {
  const [packages, setPackages] = useState<SchedulePackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmed, setConfirmed] = useState<SchedulePackage | null>(null);
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [clickedFull, setClickedFull] = useState<SchedulePackage | null>(null);

  // Private availability state
  const [privateOptions, setPrivateOptions] = useState<PrivateSlotOption[]>([]);
  const [selectedPrivateOption, setSelectedPrivateOption] = useState<PrivateSlotOption | null>(null);

  useEffect(() => {
    if (courseType === "private") {
      // Fetch private availability instead of schedule_packages
      const loadPrivate = async () => {
        setLoading(true);
        const { options } = await fetchPrivateAvailability();
        setPrivateOptions(options);
        setLoading(false);
      };
      loadPrivate();
      return;
    }

    const fetchGroup = async () => {
      setLoading(true);

      // Build query for schedule_packages filtered by level
      let query = (supabase as any)
        .from("schedule_packages")
        .select("*")
        .eq("is_active", true);

      if (selectedLevel) {
        query = query.eq("level", selectedLevel);
      }
      if (classLanguage) query = query.eq("class_language", classLanguage);

      const { data: pkgs, error } = await query;

      if (error || !pkgs) {
        console.error("Failed to fetch schedule_packages:", error);
        setPackages([]);
        setLoading(false);
        return;
      }

      // Count active members per package (via pkg_groups → pkg_group_members)
      const pkgIds = (pkgs as any[]).map((p: any) => p.id);

      // Get groups for these packages
      const { data: groups } = await (supabase as any)
        .from("pkg_groups")
        .select("id, package_id, capacity, min_to_run")
        .in("package_id", pkgIds)
        .eq("is_active", true);

      const groupList = (groups as any[]) || [];
      const groupIds = groupList.map((g: any) => g.id);

      // Count active members per group
      const memberCounts: Record<string, number> = {};
      if (groupIds.length > 0) {
        const { data: members } = await (supabase as any)
          .from("pkg_group_members")
          .select("group_id")
          .in("group_id", groupIds)
          .eq("member_status", "active");

        for (const m of (members as any[]) || []) {
          memberCounts[m.group_id] = (memberCounts[m.group_id] || 0) + 1;
        }
      }

      // Compute seats_left per package: capacity - total active members across all its groups
      const pkgMemberCount: Record<string, number> = {};
      for (const g of groupList) {
        pkgMemberCount[g.package_id] = (pkgMemberCount[g.package_id] || 0) + (memberCounts[g.id] || 0);
      }

      // A group that already has a student but is short of its minimum is the one
      // to fill first, so it starts sooner. Re, 15 Dec 2026.
      const pkgMinToRun: Record<string, number> = {};
      for (const g of groupList) {
        pkgMinToRun[g.package_id] = Math.max(pkgMinToRun[g.package_id] || 0, g.min_to_run ?? 3);
      }

      const enriched: SchedulePackage[] = (pkgs as any[]).map((p: any) => {
        const members = pkgMemberCount[p.id] || 0;
        const minToRun = pkgMinToRun[p.id] ?? 3;
        const seatsLeft = Math.max(0, (p.capacity || 5) - members);
        const priority = members >= 1 && members < minToRun && seatsLeft > 0;
        return { ...p, seats_left: seatsLeft, priority, needs_more: priority ? minToRun - members : 0 };
      });

      // Priority groups first, then by day and time
      enriched.sort((a, b) => {
        if (!!a.priority !== !!b.priority) return a.priority ? -1 : 1;
        if (a.day_of_week !== b.day_of_week) return a.day_of_week - b.day_of_week;
        return a.start_time.localeCompare(b.start_time);
      });

      setPackages(enriched);
      setLoading(false);

      // Restore confirmed state
      if (selectedGroupId) {
        const found = enriched.find((p) => p.id === selectedGroupId);
        if (found) setConfirmed(found);
      }
    };
    fetchGroup();
  }, [selectedLevel, selectedGroupId, courseType, classLanguage]);

  const alternatives = useMemo(() => {
    if (!clickedFull) return [];
    return packages
      .filter((p) => p.seats_left > 0 && p.level === clickedFull.level && p.id !== clickedFull.id)
      .sort((a, b) => {
        const aTz = a.timezone === userTimezone ? 0 : 1;
        const bTz = b.timezone === userTimezone ? 0 : 1;
        if (aTz !== bTz) return aTz - bTz;
        return timeDiffMinutes(a.start_time, 18) - timeDiffMinutes(b.start_time, 18);
      })
      .slice(0, 6);
  }, [clickedFull, packages, userTimezone]);

  const handleClick = (pkg: SchedulePackage) => {
    if (pkg.seats_left === 0) {
      setClickedFull(pkg);
      setShowAlternatives(true);
      return;
    }
    selectPackage(pkg, false);
  };

  /**
   * Record the class time this student picked.
   *
   * Every call here used to be fire-and-forget: four writes in a row, not one
   * of them reading `error`. A rejected request came back as `data === null`,
   * nothing was shown, and the green box appeared regardless - so a failure and
   * a success looked identical to the student and to the admin.
   *
   * The green box is also no longer shown until the writes have actually
   * succeeded. It used to be set on the first line of this function, before any
   * of them had run.
   */
  const selectPackage = async (pkg: SchedulePackage, isAlternative: boolean) => {
    setShowAlternatives(false);
    const local = convertSlotToTimezone(pkg.day_of_week, pkg.start_time, pkg.timezone, userTimezone);
    const label = `${local.weekday} · ${local.timeFormatted} · ${pkg.duration_min}min · ${userTimezone}`;

    const scheduleFields = {
      level: pkg.level || "",
      package_id: pkg.id,
      preferred_day: DAY_NAMES[pkg.day_of_week],
      preferred_time: formatTime(pkg.start_time),
      timezone: pkg.timezone,
    };

    const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      toast({
        title: "Could not save your choice",
        description: sessionError.message,
        variant: "destructive",
      });
      return;
    }
    const session = sessionData.session;

    if (!session) {
      // Not logged in - persist to localStorage draft for post-login sync. There
      // is nothing to fail here, so the choice is shown straight away.
      try {
        const raw = localStorage.getItem("enroll_draft");
        const draft = raw ? JSON.parse(raw) : {};
        Object.assign(draft, scheduleFields, { packageId: pkg.id, days: DAY_NAMES[pkg.day_of_week] });
        localStorage.setItem("enroll_draft", JSON.stringify(draft));
      } catch { /* ignore */ }
      setConfirmed(pkg);
      onSelect(pkg.id, label);
      return;
    }

    // Assign to group via unified RPC.
    const { error: assignError } = await (supabase as any).rpc("assign_student_to_group", {
      _package_id: pkg.id,
      _user_id: session.user.id,
    });
    if (assignError) {
      toast({
        title: "Could not save this class time",
        description: assignError.message,
        variant: "destructive",
      });
      return;
    }

    const { error: preferenceError } = await (supabase as any)
      .from("student_package_preferences")
      .upsert({
        user_id: session.user.id,
        level: pkg.level || "",
        package_id: pkg.id,
        updated_at: new Date().toISOString(),
      }, { onConflict: "user_id" });
    if (preferenceError) {
      toast({
        title: "Could not save this class time",
        description: preferenceError.message,
        variant: "destructive",
      });
      return;
    }

    // The choice is saved from here on. The two writes below decorate an
    // existing enrolment and notify the admin; neither is worth discarding a
    // saved choice over, so they report and carry on rather than returning.
    const { data: pendingEnrollments, error: pendingError } = await (supabase as any)
      .from("enrollments")
      .select("id")
      .eq("user_id", session.user.id)
      .in("status", ["PENDING", "PENDING_PAYMENT"])
      .order("created_at", { ascending: false })
      .limit(1);
    if (pendingError) {
      console.error("schedule: could not read the pending enrolment:", pendingError.message);
    } else if (pendingEnrollments && pendingEnrollments.length > 0) {
      const { error: enrollmentError } = await (supabase as any)
        .from("enrollments")
        .update(scheduleFields)
        .eq("id", pendingEnrollments[0].id);
      if (enrollmentError) {
        console.error("schedule: could not write the day and time onto the enrolment:", enrollmentError.message);
      }
    }

    if (isAlternative) {
      const userName = session.user.user_metadata?.name || session.user.email || "A student";
      const { error: notifyError } = await (supabase as any).from("admin_notifications").insert({
        message: `${userName} chose alternative schedule package (${DAY_NAMES[pkg.day_of_week]} ${formatTime(pkg.start_time)} ${pkg.timezone})`,
        type: "alternative_slot",
        related_user_id: session.user.id,
      });
      if (notifyError) {
        console.error("schedule: could not raise the alternative-slot notification:", notifyError.message);
      }
    }

    setConfirmed(pkg);
    onSelect(pkg.id, label);
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-lg bg-muted animate-pulse" />
        ))}
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 p-5 space-y-3">
        <div className="flex items-start gap-3">
          <span className="text-2xl">📅</span>
          <div>
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              No live schedule{selectedLevel ? ` for ${selectedLevel}` : ""} yet
            </p>
            <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
              We're building the schedule based on student demand. Continue to the next step to tell us your preferred day &amp; time, you're helping shape the timetable!
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (confirmed) {
    const localConfirmed = convertSlotToTimezone(confirmed.day_of_week, confirmed.start_time, confirmed.timezone, userTimezone);
    return (
      <div className="bg-accent rounded-lg p-4 flex items-start gap-3">
        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-semibold text-foreground">
            {localConfirmed.weekday} · {localConfirmed.timeFormatted}
          </p>
          <p className="text-sm text-muted-foreground">
            {confirmed.duration_min} min · {userTimezone.replace(/_/g, " ")} <span className="opacity-70">({formatTime(confirmed.start_time)} {confirmed.timezone.replace(/_/g, " ")})</span>
          </p>
          {/* This line used to read "Pending payment approval", which was not
              true. Choosing a time here records a preference; it does not hold
              a seat. A student who picked a slot and closed the dialog believed
              she had a place and had none - which is exactly what the empty
              seat behind a saved preference on 14 Sep turned out to be.
              Holding is the next step: the "Hold my place" button on the
              schedule page, or payment in the enrol flow. */}
          <p className="text-xs text-muted-foreground">
            Chosen: your place is not held until you finish the next step.
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-1 h-7 text-xs"
            onClick={() => { setConfirmed(null); onSelect("", ""); }}
          >
            Change slot
          </Button>
        </div>
      </div>
    );
  }

  // Private course type rendering
  if (courseType === "private") {
    if (privateOptions.length === 0) {
      return (
        <div className="text-center py-8 text-muted-foreground">
          <p>No private class days available right now.</p>
          <p className="text-sm mt-1">All weekdays currently have group classes scheduled.</p>
        </div>
      );
    }

    if (selectedPrivateOption) {
      const pLocal = convertSlotToTimezone(selectedPrivateOption.dayIndex, selectedPrivateOption.time, selectedPrivateOption.timezone, userTimezone);
      return (
        <div className="bg-accent rounded-lg p-4 flex items-start gap-3">
          <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="font-semibold text-foreground">
              {pLocal.weekday} · {pLocal.timeFormatted}
            </p>
            <p className="text-sm text-muted-foreground">
              {userTimezone.replace(/_/g, " ")} <span className="opacity-70">({selectedPrivateOption.weekday} {selectedPrivateOption.timeFormatted} {selectedPrivateOption.timezone.replace(/_/g, " ")})</span>
            </p>
            <p className="text-xs text-muted-foreground">Private class: pending confirmation</p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-1 h-7 text-xs"
              onClick={() => { setSelectedPrivateOption(null); onSelect("", ""); }}
            >
              Change slot
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div className="flex items-start gap-2 p-3 rounded-lg bg-accent/50 border border-border">
          <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <p className="text-sm text-muted-foreground">
            Private classes are only available on days without group classes.
          </p>
        </div>

        <p className="text-sm text-muted-foreground">Pick your preferred private class slot:</p>

        <div className="grid gap-3">
          {privateOptions.map((opt) => {
            const oLocal = convertSlotToTimezone(opt.dayIndex, opt.time, opt.timezone, userTimezone);
            return (
            <button
              key={`${opt.dayIndex}-${opt.time}`}
              type="button"
              onClick={() => {
                setSelectedPrivateOption(opt);
                const label = `${oLocal.weekday} · ${oLocal.timeFormatted} · ${userTimezone}`;
                onSelect(`private-${opt.dayIndex}-${opt.time}`, label);
              }}
              className="w-full text-left p-4 rounded-lg border-2 border-border hover:border-primary hover:bg-accent transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="font-semibold text-foreground">{oLocal.weekday}</p>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {oLocal.timeFormatted}
                    </span>
                    <span className="text-xs">{userTimezone.replace(/_/g, " ")}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground/70">
                    ({opt.weekday} {opt.timeFormatted} {opt.timezone.replace(/_/g, " ")})
                  </p>
                </div>
                <Badge variant="secondary">Private</Badge>
              </div>
            </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Pick your preferred class slot, times shown in your timezone ({userTimezone.replace(/_/g, " ")}):</p>

      <div className="grid gap-3">
        {packages.map((pkg) => {
          const local = convertSlotToTimezone(pkg.day_of_week, pkg.start_time, pkg.timezone, userTimezone);
          return (
          <button
            key={pkg.id}
            type="button"
            onClick={() => handleClick(pkg)}
            className={`focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background w-full text-left p-4 rounded-lg border-2 transition-all ${
              pkg.seats_left === 0
                ? "border-border opacity-60 hover:border-destructive/50"
                : "border-border hover:border-primary hover:bg-accent"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="font-semibold text-foreground">
                  {local.weekday}
                </p>
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {local.timeFormatted} · {pkg.duration_min}min
                  </span>
                  <span className="text-xs">{userTimezone.replace(/_/g, " ")}</span>
                </div>
                <p className="text-[11px] text-muted-foreground/70">
                  ({DAY_NAMES[pkg.day_of_week]} {formatTime(pkg.start_time)} {pkg.timezone.replace(/_/g, " ")})
                </p>
                {pkg.level && (
                  <Badge variant="outline" className="text-xs">{pkg.level}</Badge>
                )}
                {pkg.priority && (
                  <Badge className="text-xs mt-1">
                    Starts soon · needs {pkg.needs_more} more {pkg.needs_more === 1 ? "student" : "students"} / يبدأ قريباً
                  </Badge>
                )}
              </div>
              <Badge
                variant={
                  pkg.seats_left > 3 ? "secondary"
                  : pkg.seats_left > 0 ? "default"
                  : "destructive"
                }
              >
                <Users className="h-3 w-3 mr-1" />
                {pkg.seats_left > 0 ? `${pkg.seats_left} seats` : "Full"}
              </Badge>
            </div>
          </button>
          );
        })}
      </div>

      {/* Alternatives Dialog */}
      <Dialog open={showAlternatives} onOpenChange={setShowAlternatives}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Slot Full
            </DialogTitle>
            <DialogDescription>
              {clickedFull && (() => {
                const l = convertSlotToTimezone(clickedFull.day_of_week, clickedFull.start_time, clickedFull.timezone, userTimezone);
                return <>"{l.weekday} {l.timeFormatted}" is full. Choose an alternative:</>;
              })()}
            </DialogDescription>
          </DialogHeader>

          {alternatives.length === 0 ? (
            <p className="text-center text-muted-foreground py-4">
              No alternative slots available at the same level. Please contact support.
            </p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {alternatives.map((alt) => {
                const altLocal = convertSlotToTimezone(alt.day_of_week, alt.start_time, alt.timezone, userTimezone);
                return (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => selectPackage(alt, true)}
                  className="w-full text-left p-3 rounded-lg border-2 border-border hover:border-primary hover:bg-accent transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground text-sm">
                        {altLocal.weekday} · {altLocal.timeFormatted}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {alt.duration_min}min · {userTimezone.replace(/_/g, " ")}
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      <Users className="h-3 w-3 mr-1" /> {alt.seats_left} seats
                    </Badge>
                  </div>
                </button>
                );
              })}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SchedulePicker;
