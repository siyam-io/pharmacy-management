import * as React from "react";
import { connection } from "next/server";
import { listMedicines } from "@/services/medicine.service";
import { listPurchases } from "@/services/purchase.service";
import { listSuppliers } from "@/services/supplier.service";
import { PurchaseManager } from "@/components/admin/purchases/purchase-manager";

async function PurchasesContent() {
  await connection();
  const [purchases, suppliers, medData] = await Promise.all([
    listPurchases(),
    listSuppliers(),
    listMedicines({ page: 1, pageSize: 50 }),
  ]);

  return (
    <PurchaseManager
      initialPurchases={purchases}
      initialSuppliers={suppliers}
      medicines={medData.items}
    />
  );
}

export default function AdminPurchasesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <PurchasesContent />
    </React.Suspense>
  );
}
