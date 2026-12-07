import * as React from "react";
import { connection } from "next/server";
import { listBatches } from "@/services/batch.service";
import { listMedicines } from "@/services/medicine.service";
import { listSuppliers } from "@/services/supplier.service";
import { StockManager } from "@/components/admin/stock/stock-manager";

async function StockContent() {
  await connection();
  const [batches, medData, suppliers] = await Promise.all([
    listBatches("all"),
    listMedicines({ page: 1, pageSize: 50 }),
    listSuppliers(),
  ]);

  return (
    <StockManager
      initialBatches={batches}
      medicines={medData.items}
      suppliers={suppliers}
    />
  );
}

export default function AdminStockPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <StockContent />
    </React.Suspense>
  );
}
