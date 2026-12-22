import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getLevelShortLabel, normalizeLevel } from "@/constants/levels";

interface Cohort {
  package_id: string;
  level: string;
  day_of_week: number;
  start_time: string;
  min_to_run: number;
  total: number;
  names: string[];
}

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Every group class time with students, paid or waiting. Busiest first. */
export default function GroupCohorts() {
  const [rows, setRows] = useState<Cohort[]>([]);

  useEffect(() => {
    void supabase.rpc?.("admin_group_cohorts" as never)?.then(({ data }) => {
      if (Array.isArray(data)) setRows(data as unknown as Cohort[]);
    });
  }, []);

  if (rows.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Group bookings by class time</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.map((r) => (
          <div key={r.package_id} className="flex flex-wrap items-center gap-2 text-sm">
            <Badge variant={r.total >= r.min_to_run ? "default" : "secondary"}>
              {r.total}/{r.min_to_run}
            </Badge>
            <span className="font-medium">
              {getLevelShortLabel(normalizeLevel(r.level))} · {DAYS[r.day_of_week]} {r.start_time.slice(0, 5)}
            </span>
            <span className="text-muted-foreground">{r.names.join("، ")}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
