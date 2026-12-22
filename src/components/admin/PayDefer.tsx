import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import { payDeferState } from "@/lib/payDefer";
import type { StudentBundle } from "@/types/students";

/**
 * Next to a student who booked on the website and has not paid. After 2 classes
 * Re decides: one more week (2 at most) or free the weekly time. The same
 * question reaches her on Telegram; whichever she answers first counts.
 */
export default function PayDefer({ bundle }: { bundle: StudentBundle }) {
  const [busy, setBusy] = useState(false);
  const queryClient = useQueryClient();
  const state = payDeferState(bundle);
  if (!state) return null;

  async function act(action: "week" | "close") {
    if (action === "close" && !window.confirm("Free this student's weekly time? The next classes are removed.")) return;
    setBusy(true);
    const { data, error } = await supabase.rpc("admin_pay_defer" as never, { _bundle: bundle.id, _action: action } as never);
    setBusy(false);
    if (error) {
      toast({ title: "Could not save that", description: error.message, variant: "destructive" });
      return;
    }
    const said: Record<string, string> = {
      deferred: "One more week. The time stays held.",
      already: "This week was already allowed.",
      limit: "Both extra weeks are used.",
      closed_now: "The time is free again. Remove the next classes from Google Calendar.",
      closed: "The time was already released.",
      paid: "Already paid.",
    };
    toast({ title: said[String(data)] ?? "Saved" });
    await queryClient.invalidateQueries();
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${state.ask ? "border-wrong text-wrong" : "border-amber-400 text-amber-800"}`}>
        {state.label}
      </span>
      {state.ask && (
        <>
          <Button size="sm" className="h-7 text-xs" disabled={busy} onClick={() => void act("week")}>
            {bundle.pay_deferrals ? "Allow another week" : "Allow 1 week"}
          </Button>
          <Button size="sm" variant="outline" className="h-7 text-xs" disabled={busy} onClick={() => void act("close")}>
            Free the time
          </Button>
        </>
      )}
    </span>
  );
}
