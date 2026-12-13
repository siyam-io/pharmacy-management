"use client";

import * as React from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ShopSortOption } from "@/services/storefront.service";

export interface ShopFilterState {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  unitType: "" | "PIECE" | "STRIP";
  inStock: boolean;
  sort: ShopSortOption;
  page: number;
}

export interface ShopCategoryOption {
  id: string;
  name: string;
  slug: string;
}

interface ShopFiltersPanelProps {
  filters: ShopFilterState;
  categories: ShopCategoryOption[];
  onApply: (next: Partial<ShopFilterState>) => void;
  onReset: () => void;
  onCloseMobile?: () => void;
}

export function ShopFiltersPanel({
  filters,
  categories,
  onApply,
  onReset,
  onCloseMobile,
}: ShopFiltersPanelProps) {
  const [category, setCategory] = React.useState(filters.category);
  const [minPrice, setMinPrice] = React.useState(filters.minPrice);
  const [maxPrice, setMaxPrice] = React.useState(filters.maxPrice);
  const [unitType, setUnitType] = React.useState<"" | "PIECE" | "STRIP">(filters.unitType);
  const [inStock, setInStock] = React.useState(filters.inStock);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    onApply({ category, minPrice, maxPrice, unitType, inStock, page: 1 });
    onCloseMobile?.();
  };

  return (
    <form onSubmit={handleApply} className="space-y-4">
      {onCloseMobile && (
        <div className="flex items-center justify-between border-b border-border pb-3 md:hidden">
          <h3 className="text-sm font-semibold text-foreground">Filter Medicines</h3>
          <button type="button" onClick={onCloseMobile} aria-label="Close filters" className="rounded p-1 text-muted-foreground hover:bg-muted cursor-pointer">
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm text-foreground"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Price Range (৳)</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm tabular-nums text-foreground"
            />
            <input
              type="number"
              min={0}
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm tabular-nums text-foreground"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">Unit Type</label>
          <select
            value={unitType}
            onChange={(e) => setUnitType(e.target.value as "" | "PIECE" | "STRIP")}
            className="h-9 w-full rounded-md border border-input bg-card px-2.5 text-sm text-foreground"
          >
            <option value="">All Units</option>
            <option value="STRIP">Strip</option>
            <option value="PIECE">Single Piece</option>
          </select>
        </div>

        <div className="flex flex-col justify-end gap-2">
          <label className="flex h-9 cursor-pointer items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-foreground">
            <input
              type="checkbox"
              checked={inStock}
              onChange={(e) => setInStock(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>In Stock Only</span>
          </label>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="outline" size="sm" onClick={() => { onReset(); onCloseMobile?.(); }}>
          Reset
        </Button>
        <Button type="submit" size="sm">Apply Filters</Button>
      </div>
    </form>
  );
}
