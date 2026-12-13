"use client";

import * as React from "react";
import { Pill, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { MedicineCard } from "@/components/store/medicine-card";
import {
  ShopFiltersPanel,
  type ShopCategoryOption,
  type ShopFilterState,
} from "@/components/store/shop-filters-panel";
import type { ShopSortOption } from "@/services/storefront.service";
import type { MedicineDTO } from "@/types/inventory";

interface ShopCatalogProps {
  initialItems: MedicineDTO[];
  initialTotal: number;
  initialTotalPages: number;
  initialFilters: ShopFilterState;
  categories: ShopCategoryOption[];
}

function buildQueryParams(f: ShopFilterState): URLSearchParams {
  const params = new URLSearchParams({ page: String(f.page) });
  if (f.search) params.set("search", f.search);
  if (f.category) params.set("categorySlug", f.category);
  if (f.minPrice !== "") params.set("minPrice", f.minPrice);
  if (f.maxPrice !== "") params.set("maxPrice", f.maxPrice);
  if (f.unitType) params.set("unitType", f.unitType);
  if (f.inStock) params.set("inStock", "true");
  if (f.sort !== "newest") params.set("sort", f.sort);
  return params;
}

export function ShopCatalog({
  initialItems,
  initialTotal,
  initialTotalPages,
  initialFilters,
  categories,
}: ShopCatalogProps) {
  const [items, setItems] = React.useState<MedicineDTO[]>(initialItems);
  const [total, setTotal] = React.useState(initialTotal);
  const [totalPages, setTotalPages] = React.useState(initialTotalPages);
  const [filters, setFilters] = React.useState<ShopFilterState>(initialFilters);
  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const fetchFromBackend = React.useCallback(async (next: ShopFilterState) => {
    setFilters(next);
    setLoading(true);
    const apiParams = buildQueryParams(next);
    const urlParams = new URLSearchParams(apiParams);
    if (next.category) {
      urlParams.delete("categorySlug");
      urlParams.set("category", next.category);
    }
    if (next.page === 1) urlParams.delete("page");
    const qs = urlParams.toString();
    window.history.replaceState(null, "", qs ? `/shop?${qs}` : "/shop");

    const res = await fetch(`/api/store/medicines?${apiParams.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { items: MedicineDTO[]; total: number; totalPages: number };
      setItems(data.items);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    }
    setLoading(false);
  }, []);

  const updateFilters = (patch: Partial<ShopFilterState>) => {
    void fetchFromBackend({ ...filters, ...patch });
  };

  const resetAll = () => {
    void fetchFromBackend({ search: "", category: "", minPrice: "", maxPrice: "", unitType: "", inStock: false, sort: "newest", page: 1 });
  };

  const activeFilterCount =
    Number(Boolean(filters.category)) +
    Number(filters.minPrice !== "" || filters.maxPrice !== "") +
    Number(Boolean(filters.unitType)) +
    Number(filters.inStock);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={filters.search}
          onChange={(val) => updateFilters({ search: val, page: 1 })}
          placeholder="Search medicines or generics..."
        />
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button type="button" variant="outline" size="sm" onClick={() => setFiltersOpen((v) => !v)} className="justify-center">
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </Button>
          <select
            aria-label="Sort medicines"
            value={filters.sort}
            onChange={(e) => updateFilters({ sort: e.target.value as ShopSortOption, page: 1 })}
            className="h-9 rounded-md border border-input bg-card px-2.5 text-xs font-medium text-foreground sm:text-sm"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name_asc">Name: A to Z</option>
          </select>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <Button size="sm" className="shrink-0" variant={filters.category === "" ? "primary" : "outline"} onClick={() => updateFilters({ category: "", page: 1 })}>
          All
        </Button>
        {categories.map((c) => (
          <Button key={c.id} size="sm" className="shrink-0" variant={filters.category === c.slug ? "primary" : "outline"} onClick={() => updateFilters({ category: c.slug, page: 1 })}>
            {c.name}
          </Button>
        ))}
      </div>

      {filtersOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/50 md:static md:inset-auto md:z-auto md:block md:bg-transparent">
          <div className="w-full rounded-t-xl border-t border-border bg-card p-4 shadow-lg md:rounded-lg md:border md:shadow-none">
            <ShopFiltersPanel
              key={`${filters.category}-${filters.minPrice}-${filters.maxPrice}-${filters.unitType}-${filters.inStock}`}
              filters={filters}
              categories={categories}
              onApply={updateFilters}
              onReset={resetAll}
              onCloseMobile={() => setFiltersOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="tabular-nums">{total} medicine{total === 1 ? "" : "s"} found</span>
        {(activeFilterCount > 0 || filters.search) && (
          <button type="button" onClick={resetAll} className="font-medium text-primary hover:underline cursor-pointer">
            Clear all filters
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState icon={<Pill className="h-6 w-6" />} title="No medicines found" description="Try adjusting your search, category, or price range." />
      ) : (
        <div className={`grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 transition-opacity ${loading ? "opacity-60" : ""}`}>
          {items.map((med) => (
            <MedicineCard key={med.id} medicine={med} />
          ))}
        </div>
      )}

      <Pagination page={filters.page} totalPages={totalPages} onPageChange={(p) => updateFilters({ page: p })} />
    </div>
  );
}
