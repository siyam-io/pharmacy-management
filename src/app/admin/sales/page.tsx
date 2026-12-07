import * as React from "react";
import { connection } from "next/server";
import { listSales } from "@/services/sale.service";
import { getSystemSettings } from "@/services/settings.service";
import { SalesManager } from "@/components/admin/sales/sales-manager";

async function SalesContent() {
  await connection();
  const [salesData, settings] = await Promise.all([
    listSales({ page: 1, pageSize: 12 }),
    getSystemSettings(),
  ]);

  return (
    <SalesManager
      initialSales={salesData.items}
      initialTotalPages={salesData.totalPages}
      settings={settings}
    />
  );
}

export default function AdminSalesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <SalesContent />
    </React.Suspense>
  );
}
