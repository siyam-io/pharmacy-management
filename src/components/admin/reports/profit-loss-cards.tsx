import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { ProfitLossSummary } from "@/types/reports";

interface ProfitLossCardsProps {
  summary: ProfitLossSummary;
}

export function ProfitLossCards({ summary }: ProfitLossCardsProps) {
  const items = [
    { label: "Gross Sales", value: summary.grossSales, tone: "text-foreground" },
    { label: "Cost of Goods Sold", value: summary.cogs, tone: "text-muted-foreground" },
    { label: "Gross Profit", value: summary.grossProfit, tone: "text-primary" },
    { label: "Total Purchases", value: summary.totalPurchases, tone: "text-foreground" },
    { label: "Total Expenses", value: summary.totalExpenses, tone: "text-destructive" },
    {
      label: "Net Profit",
      value: summary.netProfit,
      tone:
        summary.netProfit >= 0
          ? "text-emerald-600 dark:text-emerald-400"
          : "text-destructive",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="space-y-1 pt-4">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {item.label}
            </p>
            <p className={`text-lg font-semibold tracking-tight tabular-nums ${item.tone}`}>
              {formatCurrency(item.value)}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
