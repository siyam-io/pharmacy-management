import * as React from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listMedicines } from "@/services/medicine.service";
import { listPurchases } from "@/services/purchase.service";
import { listSuppliers } from "@/services/supplier.service";
import { PurchaseManager } from "@/components/admin/purchases/purchase-manager";

async function PurchasesContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.role === "STAFF") {
    redirect("/admin");
  }
  const [initialData, suppliers, medData] = await Promise.all([
    listPurchases({ page: 1, limit: 15 }),
    listSuppliers(),
    listMedicines({ page: 1, limit: 100 }),
  ]);

  return (
    <PurchaseManager
      initialData={initialData}
      initialSuppliers={suppliers}
      medicines={medData.items}
    />
  );
}

export default function AdminPurchasesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}
    >
      <PurchasesContent />
    </React.Suspense>
  );
}
