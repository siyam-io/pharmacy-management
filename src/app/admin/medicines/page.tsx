import * as React from "react";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { listMedicines } from "@/services/medicine.service";
import { MedicineManager } from "@/components/admin/medicines/medicine-manager";

async function MedicinesContent() {
  await connection();
  const [medData, categories] = await Promise.all([
    listMedicines({ page: 1, pageSize: 12 }),
    listCategories(),
  ]);

  return (
    <MedicineManager
      initialItems={medData.items}
      initialTotalPages={medData.totalPages}
      categories={categories}
    />
  );
}

export default function AdminMedicinesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <MedicinesContent />
    </React.Suspense>
  );
}
