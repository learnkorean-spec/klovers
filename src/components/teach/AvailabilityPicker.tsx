import { useMemo } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { countSlots, DAYS, PARTS, toggleSlot, type Availability } from "@/lib/teacherCourses";
import { dayName, partName, useTr } from "./teachCopy";

export const browserTimezone = (): string => {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo"; } catch { return "Africa/Cairo"; }
};

const COMMON = [
  "Africa/Cairo", "Asia/Riyadh", "Asia/Dubai", "Asia/Seoul", "Asia/Kuala_Lumpur", "Asia/Jakarta",
  "Europe/Budapest", "Europe/Berlin", "Europe/London", "America/New_York", "America/Chicago", "America/Los_Angeles",
];

/** Days by parts of the day, tapped on and off, in the teacher's own time zone. */
export default function AvailabilityPicker({
  value, onChange, timezone, onTimezone, idPrefix = "avail",
}: {
  value: Availability; onChange: (a: Availability) => void;
  timezone: string; onTimezone: (tz: string) => void; idPrefix?: string;
}) {
  const { tr } = useTr();
  const zones = useMemo(() => {
    let all: string[] = [];
    try { all = (Intl as unknown as { supportedValuesOf?: (k: string) => string[] }).supportedValuesOf?.("timeZone") ?? []; } catch { /* older browser: the short list is enough */ }
    return { first: [...new Set([browserTimezone(), ...COMMON])], rest: all };
  }, []);
  const n = countSlots(value);

  return (
    <div className="space-y-5">
      <div>
        <label htmlFor={`${idPrefix}-tz`} className="mb-1.5 block text-sm font-semibold text-foreground">
          {tr("Your time zone", "المنطقة الزمنية", "Zona waktu Anda")}
        </label>
        <select
          id={`${idPrefix}-tz`} value={timezone} onChange={(e) => onTimezone(e.target.value)} dir="ltr"
          className="h-12 w-full rounded-xl border-2 border-border bg-card px-3 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal"
        >
          {[...new Set([timezone, ...zones.first])].filter(Boolean).map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
          {zones.rest.length > 0 && (
            <optgroup label={tr("All time zones", "كل المناطق الزمنية", "Semua zona waktu")}>
              {zones.rest.filter((z) => z !== timezone && !zones.first.includes(z)).map((z) => <option key={z} value={z}>{z.replace(/_/g, " ")}</option>)}
            </optgroup>
          )}
        </select>
      </div>
      <div>
        <p id={`${idPrefix}-grid`} className="mb-2 text-sm font-semibold text-foreground">
          {tr("Tap every time you are usually free", "اختيار كل الأوقات المتاحة عادةً", "Ketuk semua waktu luang Anda")}
        </p>
        <div role="group" aria-labelledby={`${idPrefix}-grid`} className="space-y-1.5">
          {DAYS.map((d) => (
            <div key={d} className="grid grid-cols-[4rem_repeat(3,minmax(0,1fr))] items-center gap-1.5">
              <span className="text-sm font-medium text-foreground">{dayName(d, tr)}</span>
              {PARTS.map((p) => {
                const on = value[d]?.includes(p) ?? false;
                return (
                  <button
                    key={p} type="button" aria-pressed={on} aria-label={`${dayName(d, tr)}, ${partName(p, tr)}`}
                    onClick={() => onChange(toggleSlot(value, d, p))}
                    className={cn(
                      "flex min-h-11 items-center justify-center gap-1 rounded-lg border-2 px-1 text-xs font-semibold transition-colors sm:text-sm",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-1",
                      on ? "border-charcoal bg-klovers-yellow text-charcoal" : "border-border bg-card text-muted-foreground hover:border-charcoal/50",
                    )}
                  >
                    {on && <Check className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />}
                    {partName(p, tr)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {tr("Times chosen", "عدد الأوقات المختارة", "Waktu dipilih")}: {n}
        </p>
      </div>
    </div>
  );
}
