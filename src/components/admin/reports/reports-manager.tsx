"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { downloadCsv } from "@/lib/csv";
import { PaymentSourceChart } from "@/components/admin/reports/payment-source-chart";
import { ProfitLossCards } from "@/components/admin/reports/profit-loss-cards";
import { ReportTables, type ReportTab } from "@/components/admin/reports/report-tables";
import type { ReportSummary } from "@/types/reports";

interface ReportsManagerProps {
  initialReport: ReportSummary;
}

export function ReportsManager({ initialReport }: ReportsManagerProps) {
  const [report, setReport] = React.useState<ReportSummary>(initialReport);
  const [startDate, setStartDate] = React.useState(initialReport.startDate);
  const [endDate, setEndDate] = React.useState(initialReport.endDate);
  const [activeTab, setActiveTab] = React.useState<ReportTab>("sales");

  const fetchReport = async (from: string, to: string) => {
    setStartDate(from);
    setEndDate(to);
    const res = await fetch(`/api/admin/reports?startDate=${from}&endDate=${to}`);
    if (res.ok) setReport((await res.json()) as ReportSummary);
  };

  const applyPreset = (daysBack: number | "month") => {
    const now = new Date();
    const end = now.toISOString().slice(0, 10);
    const start =
      daysBack === "month"
        ? new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10)
        : new Date(now.getTime() - daysBack * 86400000).toISOString().slice(0, 10);
    void fetchReport(start, end);
  };

  const handleExportCsv = () => {
    if (activeTab === "sales") {
      downloadCsv(`sales-${startDate}-to-${endDate}.csv`, ["Invoice", "Source", "Customer", "Method", "Status", "Total", "Date"],
        report.sales.map((s) => [s.invoiceNo, s.source, s.customerName, s.paymentMethod, s.paymentStatus, s.totalAmount, s.createdAt]));
    } else if (activeTab === "purchases") {
      downloadCsv(`purchases-${startDate}-to-${endDate}.csv`, ["Invoice", "Supplier", "Items", "Total", "Date"],
        report.purchases.map((p) => [p.invoiceNo, p.supplierName, p.itemCount, p.totalAmount, p.purchaseDate]));
    } else {
      downloadCsv(`expenses-${startDate}-to-${endDate}.csv`, ["Title", "Category", "Amount", "Date"],
        report.expenses.map((e) => [e.title, e.category, e.amount, e.expenseDate]));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Financial & Operations Reports"
        subtitle="COGS-based Profit & Loss, channel analytics, and CSV exports."
        action={
          <Button onClick={handleExportCsv}>
            <Download className="h-4 w-4" /> Export {activeTab.toUpperCase()} CSV
          </Button>
        }
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="w-40"><Input label="From" type="date" value={startDate} onChange={(e) => void fetchReport(e.target.value, endDate)} /></div>
        <div className="w-40"><Input label="To" type="date" value={endDate} onChange={(e) => void fetchReport(startDate, e.target.value)} /></div>
        <Button variant="outline" size="sm" onClick={() => applyPreset(0)}>Today</Button>
        <Button variant="outline" size="sm" onClick={() => applyPreset(6)}>Last 7 Days</Button>
        <Button variant="outline" size="sm" onClick={() => applyPreset("month")}>This Month</Button>
        <Button variant="outline" size="sm" onClick={() => applyPreset(29)}>Last 30 Days</Button>
        <Button variant="outline" size="sm" onClick={() => applyPreset(179)}>Last 6 Months</Button>
      </div>

      <ProfitLossCards summary={report.profitLoss} />
      <PaymentSourceChart bySource={report.bySource} byPaymentMethod={report.byPaymentMethod} />

      <div className="flex gap-2">
        {(["sales", "purchases", "expenses"] as ReportTab[]).map((tab) => (
          <Button key={tab} size="sm" variant={activeTab === tab ? "primary" : "outline"} onClick={() => setActiveTab(tab)}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)} ({report[tab].length})
          </Button>
        ))}
      </div>

      <ReportTables activeTab={activeTab} sales={report.sales} purchases={report.purchases} expenses={report.expenses} />
    </div>
  );
}
