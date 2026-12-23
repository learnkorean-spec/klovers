import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** A large tappable choice. Selected is shown by fill, border and a tick, never by colour alone. */
export default function ChoiceButton({
  selected, onClick, children, className, multi = true,
}: { selected: boolean; onClick: () => void; children: ReactNode; className?: string; multi?: boolean }) {
  return (
    <button
      type="button"
      role={multi ? undefined : "radio"}
      aria-pressed={multi ? selected : undefined}
      aria-checked={multi ? undefined : selected}
      onClick={onClick}
      className={cn(
        "relative flex min-h-12 items-center gap-3 rounded-xl border-2 px-4 py-2.5 text-start text-sm font-semibold text-foreground transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        selected ? "border-charcoal bg-klovers-yellow text-charcoal" : "border-border bg-card hover:border-charcoal/50",
        className,
      )}
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">{children}</span>
      {selected && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}
    </button>
  );
}
