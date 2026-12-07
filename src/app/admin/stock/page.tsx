import * as React from "react";
import { connection } from "next/server";
import { listBatches } from "@/services/batch.service";
import { listMedicines } from "@/services/medicine.service";
import { listSuppliers } from "@/services/supplier.service";
import { StockManager } from "@/components/admin/stock/stock-manager";

async function StockContent() {
  await connection();
  const [initialData, medData, suppliers] = await Promise.all([
    listBatches({ status: "all", page: 1, limit: 15 }),
    listMedicines({ page: 1, limit: 100 }),
    listSuppliers(),
  ]);

  return (
    <StockManager
      initialData={initialData}
      medicines={medData.items}
      suppliers={suppliers}
    />
  );
}

export default function AdminStockPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}
    >
      <StockContent />
    </React.Suspense>
  );
}
