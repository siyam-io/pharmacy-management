import * as React from "react";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { listMedicines } from "@/services/medicine.service";
import { MedicineManager } from "@/components/admin/medicines/medicine-manager";

async function MedicinesContent() {
  await connection();
  const [initialData, categories] = await Promise.all([
    listMedicines({ page: 1, limit: 15 }),
    listCategories(),
  ]);

  return <MedicineManager initialData={initialData} categories={categories} />;
}

export default function AdminMedicinesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}
    >
      <MedicinesContent />
    </React.Suspense>
  );
}
