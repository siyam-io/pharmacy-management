import * as React from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Pill } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { getPublicMedicineBySlug } from "@/services/storefront.service";
import { MedicineCard } from "@/components/store/medicine-card";
import { MedicineDetailActions } from "@/components/store/medicine-detail-actions";

interface MedicineDetailPageProps {
  params: Promise<{ slug: string }>;
}

async function MedicineDetailContent({ slug }: { slug: string }) {
  await connection();
  const data = await getPublicMedicineBySlug(slug);
  if (!data) notFound();

  const { medicine, related } = data;
  const outOfStock = medicine.availableStock <= 0;

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex items-center justify-center rounded-2xl border border-border bg-card p-8">
          {medicine.imageUrl ? (
            <Image src={medicine.imageUrl} alt={medicine.name} width={420} height={320} unoptimized className="max-h-80 w-auto rounded-xl object-contain" />
          ) : (
            <Pill className="h-24 w-24 text-primary/40" />
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="info">{medicine.categoryName}</Badge>
            <Badge variant={outOfStock ? "danger" : "success"}>
              {outOfStock ? "Out of Stock" : `${medicine.availableStock} available`}
            </Badge>
          </div>
          <h1 className="text-3xl font-bold text-foreground">{medicine.name}</h1>
          <p className="text-sm text-muted-foreground">
            Generic: <span className="font-medium text-foreground">{medicine.genericName}</span> • Manufacturer: {medicine.manufacturer}
          </p>
          <p className="text-2xl font-bold text-primary">
            {formatCurrency(medicine.sellingPrice)}{" "}
            <span className="text-sm font-normal text-muted-foreground">/ {medicine.unitType}</span>
          </p>
          {medicine.description && <p className="text-sm leading-relaxed text-muted-foreground">{medicine.description}</p>}
          <MedicineDetailActions medicine={medicine} />
        </div>
      </div>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-foreground">Related Medicines</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((m) => <MedicineCard key={m.id} medicine={m} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export default async function MedicineDetailPage({ params }: MedicineDetailPageProps) {
  const { slug } = await params;
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-muted-foreground">Loading medicine details...</div>}>
      <MedicineDetailContent slug={slug} />
    </React.Suspense>
  );
}
