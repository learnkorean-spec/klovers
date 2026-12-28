import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/**
 * One section of the Today screen. It folds, and remembers that it was folded
 * on this device. A folded section is not mounted, so it asks the database for
 * nothing.
 */
export default function TodaySection({ id, title, hint, folded = false, children }: {
  id: string; title: string; hint?: ReactNode; folded?: boolean; children: ReactNode;
}) {
  const key = `admin-today:${id}`;
  const [open, setOpen] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? saved === "open" : !folded;
    } catch { return !folded; }
  });
  const toggle = () => {
    setOpen(!open);
    try { localStorage.setItem(key, open ? "folded" : "open"); } catch { /* private mode */ }
  };
  return (
    <section id={`today-${id}`} className="scroll-mt-20 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-bold">
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            className="flex min-h-9 items-center gap-2 rounded-md text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "" : "-rotate-90"}`} aria-hidden="true" />
            {title}
          </button>
        </h2>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
      {open && (
        <>
          {/* Several queues draw nothing when they are clear. Say so, instead of a heading over a gap. */}
          <div className="peer empty:hidden">{children}</div>
          <p className="hidden text-sm text-muted-foreground peer-empty:block">Nothing waiting here.</p>
        </>
      )}
    </section>
  );
}
