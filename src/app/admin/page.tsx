import * as React from "react";
import { connection } from "next/server";
import { getDashboardSummary } from "@/services/dashboard.service";
import { PageHeader } from "@/components/ui/page-header";
import { AlertsPanel } from "@/components/admin/dashboard/alerts-panel";
import { KpiCards } from "@/components/admin/dashboard/kpi-cards";
import { RecentSalesCard } from "@/components/admin/dashboard/recent-sales-card";
import { SalesTrendChart } from "@/components/admin/dashboard/sales-trend-chart";
import { TopMedicinesCard } from "@/components/admin/dashboard/top-medicines-card";

async function DashboardContent() {
  await connection();
  const data = await getDashboardSummary();

  return (
    <div className="space-y-6">
      <KpiCards data={data} />
      <SalesTrendChart data={data.dailyTrend} />
      <div className="grid gap-6 lg:grid-cols-2">
        <TopMedicinesCard medicines={data.topMedicines} />
        <AlertsPanel
          expiringBatches={data.expiringBatches}
          lowStockCount={data.lowStockCount}
        />
      </div>
      <RecentSalesCard sales={data.recentSales} />
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time pharmacy revenue, COGS-based net profit, and inventory alerts."
      />
      <React.Suspense
        fallback={
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-28 animate-pulse rounded-xl border border-border bg-card"
              />
            ))}
          </div>
        }
      >
        <DashboardContent />
      </React.Suspense>
    </div>
  );
}
