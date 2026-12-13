import * as React from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getReportSummary } from "@/services/report.service";
import { ReportsManager } from "@/components/admin/reports/reports-manager";

async function ReportsContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.role === "STAFF") {
    redirect("/admin");
  }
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
