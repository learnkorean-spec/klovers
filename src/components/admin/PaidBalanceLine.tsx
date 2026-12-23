import type { PaidBalance } from "@/lib/paidBalance";
import { formatMoney, formatSessionDate } from "@/types/students";

const classes = (n: number) => `${n} ${n === 1 ? "class" : "classes"}`;

/** Paid, taken and left, always in this order: see src/lib/paidBalance.ts. */
export default function PaidBalanceLine({ balance: b }: { balance: PaidBalance | null }) {
  if (!b) return null;
  const owes = b.left < 0;
  const cells: [string, string, string][] = [
    ["Paid", formatMoney(b.paid, b.currency), `= ${classes(b.covered)}`],
    ["Taken", classes(b.taken), ""],
    owes
      ? ["Not paid", classes(-b.left), "already taken"]
      : ["Paid classes left", String(b.left), b.extra > 0 ? `+ ${formatMoney(b.extra, b.currency)}` : ""],
  ];
  return (
    <div dir="ltr" data-testid="paid-balance" className="rounded-md bg-muted/50 px-3 py-2 space-y-1.5">
      <dl className="grid grid-cols-3 gap-2">
        {cells.map(([label, main, note], i) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className={`text-sm font-semibold ${i === 2 && b.left <= 0 ? "text-destructive" : ""}`}>
              {main} {note && <span className="block font-normal text-xs text-muted-foreground sm:inline">{note}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {(b.payBefore || b.lastPaidDate || b.due > 0) && (
        <p className="text-xs text-foreground">
          {b.lastPaidDate && <>Paid up to {formatSessionDate(b.lastPaidDate)}. </>}
          {b.due > 0 && <>{formatMoney(b.due, b.currency)} to pay{b.payBefore ? ` before the class on ${formatSessionDate(b.payBefore)}` : ""}.</>}
        </p>
      )}
    </div>
  );
}
