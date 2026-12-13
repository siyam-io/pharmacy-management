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
    <section className="mx-auto max-w-7xl space-y-4 px-4 sm:space-y-6 sm:px-6">
      <div className="flex items-end justify-between gap-4 border-b border-border pb-3 sm:pb-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-2xl">
            Featured Medicines
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:mt-1 sm:text-sm">
            Live in-stock catalog with direct quantity selection.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-primary hover:underline sm:text-sm"
        >
          View All <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {medicines.map((med) => (
          <MedicineCard key={med.id} medicine={med} />
        ))}
      </div>
    </section>
  );
}
