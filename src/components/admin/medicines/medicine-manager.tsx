"use client";

import * as React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { InstantStockModal } from "@/components/admin/medicines/instant-stock-modal";
import { MedicineTable } from "@/components/admin/medicines/medicine-table";
import type { CategoryDTO, MedicineDTO } from "@/types/inventory";
import type { PaginatedResult } from "@/types/pagination";

interface MedicineManagerProps {
  initialData: PaginatedResult<MedicineDTO>;
  categories: CategoryDTO[];
}

export function MedicineManager({ initialData, categories }: MedicineManagerProps) {
  const [data, setData] = React.useState<PaginatedResult<MedicineDTO>>(initialData);
  const [search, setSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [unitType, setUnitType] = React.useState("");
  const [stockStatus, setStockStatus] = React.useState("all");
  const [stockMed, setStockMed] = React.useState<MedicineDTO | null>(null);

  const fetchMedicines = React.useCallback(
    async (q: string, cat: string, unit: string, stock: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (cat) params.set("categoryId", cat);
      if (unit) params.set("unitType", unit);
      if (stock && stock !== "all") params.set("stockStatus", stock);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));

      const res = await fetch(`/api/admin/medicines?${params.toString()}`);
      if (res.ok) setData((await res.json()) as PaginatedResult<MedicineDTO>);
    },
    [initialData.limit]
  );

  const handleDelete = async (med: MedicineDTO) => {
    const res = await fetch(`/api/admin/medicines/${med.id}`, { method: "DELETE" });
    const body = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(body.error ?? "Failed to delete medicine");
      return;
    }
    toast.success(`${med.name} removed or deactivated`);
    await fetchMedicines(search, categoryId, unitType, stockStatus, data.page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Catalog"
        subtitle="Manage pharmacy medicines, pricing, and stock thresholds."
        action={
          <Link href="/admin/medicines/new">
            <Button>
              <Plus className="h-4 w-4" strokeWidth={1.5} /> Add Medicine
            </Button>
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          value={search}
          onChange={(val) => { setSearch(val); void fetchMedicines(val, categoryId, unitType, stockStatus, 1); }}
          placeholder="Search name, generic, SKU, manufacturer..."
        />
        <Select
          options={[{ label: "All Categories", value: "" }, ...categories.map((c) => ({ label: c.name, value: c.id }))]}
          value={categoryId}
          onChange={(e) => { setCategoryId(e.target.value); void fetchMedicines(search, e.target.value, unitType, stockStatus, 1); }}
        />
        <Select
          options={[{ label: "All Units", value: "" }, { label: "Strip", value: "STRIP" }, { label: "Piece", value: "PIECE" }]}
          value={unitType}
          onChange={(e) => { setUnitType(e.target.value); void fetchMedicines(search, categoryId, e.target.value, stockStatus, 1); }}
        />
        <Select
          options={[{ label: "All Stock States", value: "all" }, { label: "In Stock", value: "in_stock" }, { label: "Low Stock", value: "low_stock" }, { label: "Out of Stock", value: "out_of_stock" }]}
          value={stockStatus}
          onChange={(e) => { setStockStatus(e.target.value); void fetchMedicines(search, categoryId, unitType, e.target.value, 1); }}
        />
      </div>

      <MedicineTable medicines={data.items} onInstantStock={setStockMed} onDelete={handleDelete} />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={(p) => void fetchMedicines(search, categoryId, unitType, stockStatus, p)}
      />
      <InstantStockModal
        key={stockMed?.id ?? "none"}
        medicine={stockMed}
        onClose={() => setStockMed(null)}
        onSaved={() => void fetchMedicines(search, categoryId, unitType, stockStatus, data.page)}
      />
    </div>
  );
}
