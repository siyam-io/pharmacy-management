import * as React from "react";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { listMedicines } from "@/services/medicine.service";
import { getSystemSettings } from "@/services/settings.service";
import { PosWorkspace } from "@/components/admin/pos/pos-workspace";

async function PosContent() {
  await connection();
  const [medData, categories, settings] = await Promise.all([
    listMedicines({ page: 1, pageSize: 50 }),
    listCategories(),
    getSystemSettings(),
  ]);

  return (
    <PosWorkspace
      initialMedicines={medData.items.filter((m) => m.isActive)}
      categories={categories}
      settings={settings}
    />
  );
}

export default function AdminPosPage() {
  return (
    <React.Suspense
      fallback={<div className="h-96 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <PosContent />
    </React.Suspense>
  );
}
