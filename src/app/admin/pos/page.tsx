import * as React from "react";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { listMedicines } from "@/services/medicine.service";
import { getSaleById } from "@/services/sale.service";
import { getSystemSettings } from "@/services/settings.service";
import { PosWorkspace } from "@/components/admin/pos/pos-workspace";

async function PosContent({ editSaleId }: { editSaleId?: string }) {
  await connection();
  const [medData, categories, settings, rawSale] = await Promise.all([
    listMedicines({ page: 1, pageSize: 50 }),
    listCategories(),
    getSystemSettings(),
    editSaleId ? getSaleById(editSaleId) : Promise.resolve(null),
  ]);

  const editingSale = rawSale && rawSale.orderStatus !== "DELIVERED" ? rawSale : null;

  return (
    <PosWorkspace
      initialMedicines={medData.items.filter((m) => m.isActive)}
      categories={categories}
      settings={settings}
      editingSale={editingSale}
    />
  );
}

export default async function AdminPosPage({
  searchParams,
}: {
  searchParams: Promise<{ editSaleId?: string }>;
}) {
  const { editSaleId } = await searchParams;
  return (
    <React.Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <PosContent editSaleId={editSaleId} />
    </React.Suspense>
  );
}
