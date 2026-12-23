import type { ReactNode } from "react";

/** A choice that can be on or off. A real button, so it works with a keyboard and a screen reader. */
export function ToggleChip({ on, onToggle, children }: { on: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onToggle}
      className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFE600] ${
        on ? "border-[#FFE600] bg-[#FFE600] text-[#0C0A16]" : "border-white/20 text-[#F3F1FA] hover:border-[#FFE600]/60"
      }`}
    >
      {children}
    </button>
  );
}
