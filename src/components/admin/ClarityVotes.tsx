import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";

type Vote = { clear: boolean; tab: string | null; created_at: string };

/** Answers to "Is this page clear?" on the student dashboard, all time. Saved since 31 Dec 2026. */
export default function ClarityVotes() {
  const { data, error } = useQuery({
    queryKey: ["dashboard-clarity-votes"],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from("dashboard_clarity_votes")
        .select("clear, tab, created_at")
        .order("created_at", { ascending: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as Vote[];
    },
  });
  const yes = (data ?? []).filter((v) => v.clear).length;
  const no = (data ?? []).length - yes;
  return (
    <Card>
      <CardContent className="p-4 text-sm text-muted-foreground">
        {error
          ? "Could not load the answers."
          : !data
          ? "Loading..."
          : data.length === 0
          ? "No answers yet. Each student is asked once, at the bottom of the dashboard."
          : <><b className="text-foreground">{yes}</b> clear, <b className="text-foreground">{no}</b> a bit confusing. Last answer {new Date(data[0].created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}.</>}
      </CardContent>
    </Card>
  );
}
