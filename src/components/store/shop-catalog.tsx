"use client";

import * as React from "react";
import { Pill } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { MedicineCard } from "@/components/store/medicine-card";
import type { MedicineDTO } from "@/types/inventory";

interface ShopCategory {
  id: string;
  name: string;
  slug: string;
}

interface ShopCatalogProps {
  initialItems: MedicineDTO[];
  initialTotalPages: number;
  initialSearch: string;
  initialCategory: string;
  categories: ShopCategory[];
}

export function ShopCatalog({
  initialItems,
  initialTotalPages,
  initialSearch,
  initialCategory,
  categories,
}: ShopCatalogProps) {
  const [items, setItems] = React.useState<MedicineDTO[]>(initialItems);
  const [search, setSearch] = React.useState(initialSearch);
  const [categorySlug, setCategorySlug] = React.useState(initialCategory);
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(initialTotalPages);

  const loadCatalog = React.useCallback(async (q: string, cat: string, p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (cat) params.set("categorySlug", cat);
    params.set("page", String(p));
    const res = await fetch(`/api/store/medicines?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { items: MedicineDTO[]; totalPages: number };
      setItems(data.items);
      setTotalPages(data.totalPages);
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={(val) => { setSearch(val); setPage(1); void loadCatalog(val, categorySlug, 1); }}
          placeholder="Search medicines or generics..."
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={categorySlug === "" ? "primary" : "outline"}
            onClick={() => { setCategorySlug(""); setPage(1); void loadCatalog(search, "", 1); }}
          >
            All
          </Button>
          {categories.map((c) => (
            <Button
              key={c.id}
              size="sm"
              variant={categorySlug === c.slug ? "primary" : "outline"}
              onClick={() => { setCategorySlug(c.slug); setPage(1); void loadCatalog(search, c.slug, 1); }}
            >
              {c.name}
            </Button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Pill className="h-6 w-6" />}
          title="No medicines found"
          description="Try a different search term or category filter."
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {items.map((med) => (
            <MedicineCard key={med.id} medicine={med} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={(p) => { setPage(p); void loadCatalog(search, categorySlug, p); }}
      />
    </div>
  );
}
