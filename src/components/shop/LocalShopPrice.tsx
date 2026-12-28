import { useVisitorCountry } from "@/hooks/useVisitorCountry";
import { shopLocalText } from "@/lib/localPrice";

/** "About 26 SAR" beside a shop price (minor units), or nothing. The price itself is what gets charged. */
export function LocalShopPrice({ amount, currency, isAr, isId, className = "" }: {
  amount: number; currency: string; isAr: boolean; isId?: boolean; className?: string;
}) {
  const text = shopLocalText(amount, currency, isAr, isId, useVisitorCountry());
  return text ? <span className={`font-normal text-muted-foreground ${className}`}>{text}</span> : null;
}
