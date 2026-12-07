import * as React from "react";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { PageHeader } from "@/components/ui/page-header";
import { MedicineForm } from "@/components/admin/medicines/medicine-form";

async function NewMedicineContent() {
  await connection();
  const categories = await listCategories();

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Add New Medicine"
        subtitle="Create a new medicine entry in the pharmacy catalog."
      />
      <MedicineForm categories={categories} />
    </div>
  );
}

export default function AdminNewMedicinePage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <NewMedicineContent />
    </React.Suspense>
  );
}
