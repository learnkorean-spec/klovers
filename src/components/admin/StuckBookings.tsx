import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Row {
  enrollment_id: string; name: string; phone: string | null; plan_type: string; class_name: string | null;
  stage: "unfinished" | "no_telegram" | "waiting"; since: string; needed: number | null;
}
const STAGE = {
  unfinished: "Booked, did not finish",
  no_telegram: "Did not press Start on Telegram",
  waiting: "Waiting for the class to fill",
};

/** Bookings that stopped half way, oldest first. The bot follows up by itself; this is where Re sees them. */
export default function StuckBookings() {
  const { data = [] } = useQuery<Row[]>({
    queryKey: ["admin", "stuck-bookings"],
    queryFn: async () => {
      const { data: rows, error } = await supabase.rpc("admin_stuck_bookings" as never);
      if (error) throw error;
      return (rows ?? []) as unknown as Row[];
    },
    staleTime: 30_000,
  });
  if (data.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">Bookings that need a next step</p>
      {data.map((r) => {
        const days = Math.floor((Date.now() - new Date(r.since).getTime()) / 86_400_000);
        return (
          <div key={r.enrollment_id} className="flex flex-wrap items-center gap-1.5 text-sm">
            <span className="font-medium">{r.name}</span>
            <span className="text-muted-foreground">· {r.class_name ?? r.plan_type} · {days === 0 ? "today" : `${days} day${days === 1 ? "" : "s"}`}</span>
            <span className="rounded-full border border-amber-400 px-2.5 py-0.5 text-xs font-medium text-amber-800">
              {STAGE[r.stage]}{r.stage === "waiting" && r.needed ? `, ${r.needed} more needed` : ""}
            </span>
            {r.phone && (
              <a className="text-xs underline" dir="ltr" href={`https://wa.me/${r.phone.replace(/\D/g, "").replace(/^00/, "")}`} target="_blank" rel="noreferrer">{r.phone}</a>
            )}
          </div>
        );
      })}
    </div>
  );
}
