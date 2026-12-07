import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MedicineCard } from "@/components/store/medicine-card";
import type { MedicineDTO } from "@/types/inventory";

interface FeaturedMedicinesProps {
  medicines: MedicineDTO[];
}

export function FeaturedMedicines({ medicines }: FeaturedMedicinesProps) {
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
      <div className="flex items-end justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Featured Medicines
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Live in-stock catalog with direct quantity selection.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          View All <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {medicines.map((med) => (
          <MedicineCard key={med.id} medicine={med} />
        ))}
      </div>
    </section>
  );
}
