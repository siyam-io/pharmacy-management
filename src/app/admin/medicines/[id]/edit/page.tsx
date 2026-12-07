import * as React from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { listCategories } from "@/services/category.service";
import { getMedicineById } from "@/services/medicine.service";
import { PageHeader } from "@/components/ui/page-header";
import { MedicineForm } from "@/components/admin/medicines/medicine-form";

interface EditMedicinePageProps {
  params: Promise<{ id: string }>;
}

async function EditMedicineContent({ id }: { id: string }) {
  await connection();
  const [medicine, categories] = await Promise.all([
    getMedicineById(id),
    listCategories(),
  ]);

  if (!medicine) {
    notFound();
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title={`Edit ${medicine.name}`}
        subtitle="Update medicine details, pricing, and threshold settings."
      />
      <MedicineForm categories={categories} initialMedicine={medicine} />
    </div>
  );
}

export default async function AdminEditMedicinePage({
  params,
}: EditMedicinePageProps) {
  const { id } = await params;
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <EditMedicineContent id={id} />
    </React.Suspense>
  );
}
