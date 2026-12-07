import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { DashboardSummary } from "@/types/reports";

interface KpiCardsProps {
  data: DashboardSummary;
}

export function KpiCards({ data }: KpiCardsProps) {
  const cards = [
    {
      label: "Today's Sales",
      value: formatCurrency(data.todaySales),
      subtext: "Counter & online revenue today",
      tone: "text-foreground",
    },
    {
      label: "Monthly Revenue",
      value: formatCurrency(data.monthlyRevenue),
      subtext: "Current month gross sales",
      tone: "text-foreground",
    },
    {
      label: "Monthly Expenses",
      value: formatCurrency(data.monthlyExpenses),
      subtext: "Recorded operational costs",
      tone: "text-foreground",
    },
    {
      label: "Monthly Net Profit",
      value: formatCurrency(data.monthlyNetProfit),
      subtext: "Revenue minus COGS & expenses",
      tone:
        data.monthlyNetProfit >= 0
          ? "text-primary"
          : "text-destructive",
    },
    {
      label: "Active Catalog",
      value: String(data.totalMedicines),
      subtext: "Published active medicines",
      tone: "text-foreground",
    },
    {
      label: "Inventory Alerts",
      value: `${data.lowStockCount} Low / ${data.expiringSoonCount} Exp`,
      subtext: "Low stock & <= 30d expiry",
      tone:
        data.lowStockCount > 0 || data.expiringSoonCount > 0
          ? "text-amber-600 dark:text-amber-400"
          : "text-foreground",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <Card key={c.label}>
          <CardContent className="space-y-1 pt-5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {c.label}
            </p>
            <p className={`text-2xl font-semibold tracking-tight tabular-nums ${c.tone}`}>
              {c.value}
            </p>
            <p className="text-xs text-muted-foreground">{c.subtext}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
