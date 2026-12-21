import { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { normalizeLevel } from "@/constants/levels";

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/**
 * Direct join link for one group class: /join/hangul-friday, /join/l1-monday.
 * The slug is "<level>-<weekday>"; the class is looked up live in
 * schedule_packages, so nothing here needs updating when a time is added.
 * It hands over to /enroll-now with that exact class preselected and the
 * timezone fixed to the class's own (Cairo), so the day label is right for
 * the people this link is sent to.
 */
const JoinSlotPage = () => {
  const { slug = "" } = useParams();
  const [target, setTarget] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const [levelPart, dayPart] = slug.toLowerCase().split("-");
      const level = normalizeLevel(levelPart || "");
      const dow = DAYS.indexOf(dayPart || "");
      let dest = "/enroll-now";
      if (level && dow >= 0) {
        const { data, error: dataErr } = await supabase
          .from("schedule_packages")
          .select("id, level, day_of_week, timezone")
          .eq("level", level)
          .eq("day_of_week", dow)
          .eq("is_active", true)
          .eq("course_type", "group")
          .order("created_at")
          .limit(1); if (dataErr) console.error("[JoinSlotPage] data:", dataErr);
        const row = (data as any[] | null)?.[0];
        if (row) {
          const q = new URLSearchParams({
            level: row.level,
            classType: "group",
            slot: row.id,
            tz: row.timezone || "Africa/Cairo",
            step: "2",
          });
          dest = `/enroll-now?${q.toString()}`;
        } else {
          dest = `/enroll-now?level=${encodeURIComponent(level)}&classType=group&step=2`;
        }
      }
      if (!cancelled) setTarget(dest);
    })();
    return () => { cancelled = true; };
  }, [slug]);

  if (!target) return <div className="min-h-screen" aria-busy="true" />;
  return <Navigate to={target} replace />;
};

export default JoinSlotPage;
