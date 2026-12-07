"use client";

import * as React from "react";
import { Pill, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { formatCurrency } from "@/lib/utils";
import type { CategoryDTO, MedicineDTO } from "@/types/inventory";

interface PosMedicineGridProps {
  medicines: MedicineDTO[];
  categories: CategoryDTO[];
  onAdd: (medicine: MedicineDTO) => void;
}

export function PosMedicineGrid({
  medicines,
  categories,
  onAdd,
}: PosMedicineGridProps) {
  const [search, setSearch] = React.useState("");
  const [selectedCat, setSelectedCat] = React.useState("");

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return medicines.filter((m) => {
      if (selectedCat && m.categoryId !== selectedCat) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.sku.toLowerCase().includes(q)
      );
    });
  }, [medicines, search, selectedCat]);

  return (
    <div className="space-y-4">
      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search medicine by name, generic, or SKU..."
        className="sm:max-w-full"
      />

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={selectedCat === "" ? "primary" : "outline"}
          onClick={() => setSelectedCat("")}
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat.id}
            size="sm"
            variant={selectedCat === cat.id ? "primary" : "outline"}
            onClick={() => setSelectedCat(cat.id)}
          >
            {cat.name}
          </Button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((med) => {
          const outOfStock = med.availableStock <= 0;
          return (
            <button
              key={med.id}
              type="button"
              disabled={outOfStock}
              onClick={() => onAdd(med)}
              className="flex flex-col justify-between rounded-xl border border-border bg-card p-3.5 text-left transition-colors hover:border-primary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Pill className="h-4 w-4" />
                  </span>
                  <Badge variant={outOfStock ? "danger" : "success"}>
                    {outOfStock ? "Out of Stock" : `${med.availableStock} left`}
                  </Badge>
                </div>
                <p className="pt-1 font-semibold text-foreground">{med.name}</p>
                <p className="text-xs text-muted-foreground">{med.genericName}</p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-2">
                <span className="font-bold text-primary">
                  {formatCurrency(med.sellingPrice)}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  {med.unitType} <Plus className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
