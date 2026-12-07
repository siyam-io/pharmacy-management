"use client";

import * as React from "react";
import type { UnitType } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SearchInput } from "@/components/ui/search-input";
import { formatCurrency } from "@/lib/utils";
import type { CategoryDTO, MedicineDTO } from "@/types/inventory";

interface PosMedicineGridProps {
  medicines: MedicineDTO[];
  categories: CategoryDTO[];
  onAdd: (medicine: MedicineDTO, unitMode: UnitType) => void;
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
          const canSplit = med.unitType === "STRIP" && med.piecesPerStrip > 1;
          const piecePrice = canSplit
            ? Number((med.sellingPrice / med.piecesPerStrip).toFixed(2))
            : med.sellingPrice;
          return (
            <div
              key={med.id}
              className="flex flex-col justify-between rounded-lg border border-border bg-card p-3.5 text-left"
            >
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                    {med.sku}
                  </span>
                  <Badge variant={outOfStock ? "danger" : "success"}>
                    {outOfStock ? "Out of Stock" : `${med.availableStock} pcs`}
                  </Badge>
                </div>
                <p className="pt-0.5 font-semibold text-foreground">{med.name}</p>
                <p className="text-xs text-muted-foreground">{med.genericName}</p>
              </div>
              <div className="mt-3 space-y-2 border-t border-border pt-2.5 tabular-nums">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="font-semibold text-foreground">
                    {formatCurrency(piecePrice)} / {med.unitType === "STRIP" && !canSplit ? "strip" : "pc"}
                  </span>
                  {canSplit && (
                    <span className="text-muted-foreground">
                      {formatCurrency(med.sellingPrice)} / strip ({med.piecesPerStrip})
                    </span>
                  )}
                </div>
                <div className={canSplit ? "grid grid-cols-2 gap-1.5" : "grid grid-cols-1"}>
                  <Button
                    size="sm"
                    variant={canSplit ? "outline" : "primary"}
                    disabled={med.availableStock < 1}
                    onClick={() => onAdd(med, med.unitType === "STRIP" && !canSplit ? "STRIP" : "PIECE")}
                  >
                    {med.unitType === "STRIP" && !canSplit ? "+ Strip" : "+ Piece"}
                  </Button>
                  {canSplit && (
                    <Button
                      size="sm"
                      disabled={med.availableStock < med.piecesPerStrip}
                      onClick={() => onAdd(med, "STRIP")}
                    >
                      + Strip
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
