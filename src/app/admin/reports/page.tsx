import * as React from "react";
import { connection } from "next/server";
import { getReportSummary } from "@/services/report.service";
import { ReportsManager } from "@/components/admin/reports/reports-manager";

async function ReportsContent() {
  await connection();
  const initialReport = await getReportSummary();
  return <ReportsManager initialReport={initialReport} />;
}

export default function AdminReportsPage() {
  return (
    <React.Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <ReportsContent />
    </React.Suspense>
  );
}
