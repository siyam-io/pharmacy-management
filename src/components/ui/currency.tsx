import * as React from "react";
import { formatCurrency } from "@/lib/utils";

interface CurrencyProps {
  amount: number | string | { toString(): string } | null | undefined;
  currency?: string;
  className?: string;
}

export function Currency({ amount, currency = "BDT", className = "" }: CurrencyProps) {
  const formatted = formatCurrency(amount, currency);
  if (currency === "BDT" && formatted.startsWith("৳")) {
    return (
      <span className={`inline-flex items-baseline tabular-nums ${className}`}>
        <span className="mr-0.5 text-[1.18em] font-semibold leading-none">৳</span>
        <span>{formatted.slice(1)}</span>
      </span>
    );
  }
  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}
