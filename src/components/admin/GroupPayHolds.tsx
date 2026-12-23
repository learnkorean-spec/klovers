import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { groupHoldState, type GroupPayHold } from "@/lib/payDefer";

/**
 * Group students who attend before paying. After 2 classes Re decides here or
 * on Telegram: one more week (2 at most) or free the seat. With `userId`, only
 * that student (next to the name in My students); without, everyone (Matcher).
 */
export default function GroupPayHolds({ userId }: { userId?: string }) {
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const { data = [] } = useQuery<GroupPayHold[]>({
    queryKey: ["admin", "group-pay-holds"],
    queryFn: async () => {
      const { data: rows, error } = await supabase.rpc("admin_group_pay_holds" as never);
      if (error) throw error;
      return (rows ?? []) as unknown as GroupPayHold[];
    },
    staleTime: 30_000,
  });
  const rows = userId ? data.filter((r) => r.user_id === userId) : data;
  if (rows.length === 0) return null;

  async function act(ref: string, action: "week" | "close") {
    if (action === "close" && !window.confirm("Free this student's seat in the group?")) return;
    setBusy(true);
    const { data: result, error } = await supabase.rpc("admin_group_pay_defer" as never, { _ref: ref, _action: action } as never);
    setBusy(false);
    if (error) {
      toast({ title: "Could not save that", description: error.message, variant: "destructive" });
      return;
    }
    const said: Record<string, string> = {
      deferred: "One more week. The seat stays held.",
      already: "This week was already allowed.",
      limit: "Both extra weeks are used.",
      closed_now: "The seat is free. Remove the student from the Telegram group.",
      closed: "The seat was already free.",
      paid: "Already paid, or the receipt is waiting for you.",
    };
    toast({ title: said[String(result)] ?? "Saved" });
    await queryClient.invalidateQueries({ queryKey: ["admin"] });
  }

  return (
    <div className="space-y-1.5">
      {!userId && <p className="text-sm font-medium">In a group, not paid yet</p>}
      {rows.map((r) => {
        const state = groupHoldState(r);
        return (
          <div key={r.ref_id} className="flex flex-wrap items-center gap-1.5 text-sm">
            {!userId && <span className="font-medium">{r.name} <span className="font-normal text-muted-foreground">· {r.class_name} · {r.price}</span></span>}
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${state.ask ? "border-wrong text-wrong" : "border-amber-400 text-amber-800"}`}>
              {state.label}
            </span>
            {state.ask && (
              <>
                <Button size="sm" className="h-7 text-xs" disabled={busy} onClick={() => void act(r.ref_id, "week")}>
                  {r.pay_deferrals ? "Allow another week" : "Allow 1 week"}
                </Button>
                <Button size="sm" variant="outline" className="h-7 text-xs" disabled={busy} onClick={() => void act(r.ref_id, "close")}>
                  Free the seat
                </Button>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
