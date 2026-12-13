import * as React from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listSales } from "@/services/sale.service";
import { getSystemSettings } from "@/services/settings.service";
import { SalesManager } from "@/components/admin/sales/sales-manager";

async function SalesContent() {
  await connection();
  const user = await getCurrentUser();
  const [initialData, settings] = await Promise.all([
    listSales({
      page: 1,
      limit: 15,
      processedById: user?.role === "STAFF" ? user.id : undefined,
    }),
    getSystemSettings(),
  ]);

  return <SalesManager initialData={initialData} settings={settings} />;
}

export default function AdminSalesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}
    >
      <SalesContent />
    </React.Suspense>
  );
}
