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
import { MedicineTable } from "@/components/admin/medicines/medicine-table";
import type { CategoryDTO, MedicineDTO } from "@/types/inventory";

interface MedicineManagerProps {
  initialItems: MedicineDTO[];
  initialTotalPages: number;
  categories: CategoryDTO[];
}

export function MedicineManager({
  initialItems,
  initialTotalPages,
  categories,
}: MedicineManagerProps) {
  const [items, setItems] = React.useState<MedicineDTO[]>(initialItems);
  const [search, setSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(initialTotalPages);

  const fetchMedicines = React.useCallback(
    async (nextSearch: string, nextCat: string, nextPage: number) => {
      const params = new URLSearchParams();
      if (nextSearch) params.set("search", nextSearch);
      if (nextCat) params.set("categoryId", nextCat);
      params.set("page", String(nextPage));

      const res = await fetch(`/api/admin/medicines?${params.toString()}`);
      if (res.ok) {
        const data = (await res.json()) as {
          items: MedicineDTO[];
          totalPages: number;
        };
        setItems(data.items);
        setTotalPages(data.totalPages);
      }
    },
    []
  );

  const handleDelete = async (med: MedicineDTO) => {
    const res = await fetch(`/api/admin/medicines/${med.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to delete medicine");
      return;
    }
    toast.success(`${med.name} removed or deactivated`);
    await fetchMedicines(search, categoryId, page);
  };

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...categories.map((c) => ({ label: c.name, value: c.id })),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Medicine Catalog"
        subtitle="Manage pharmacy medicines, pricing, and stock thresholds."
        action={
          <Link href="/admin/medicines/new">
            <Button>
              <Plus className="h-4 w-4" />
              Add Medicine
            </Button>
          </Link>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={search}
          onChange={(val) => {
            setSearch(val);
            setPage(1);
            void fetchMedicines(val, categoryId, 1);
          }}
          placeholder="Search name, generic, or SKU..."
        />
        <div className="w-full sm:w-56">
          <Select
            options={categoryOptions}
            value={categoryId}
            onChange={(e) => {
              const nextCat = e.target.value;
              setCategoryId(nextCat);
              setPage(1);
              void fetchMedicines(search, nextCat, 1);
            }}
          />
        </div>
      </div>

      <MedicineTable medicines={items} onDelete={handleDelete} />
      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={(nextPage) => {
          setPage(nextPage);
          void fetchMedicines(search, categoryId, nextPage);
        }}
      />
    </div>
  );
}
