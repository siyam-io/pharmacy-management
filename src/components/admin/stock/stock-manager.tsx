"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { BatchEditModal } from "@/components/admin/stock/batch-edit-modal";
import { BatchFormModal } from "@/components/admin/stock/batch-form-modal";
import { BatchTable } from "@/components/admin/stock/batch-table";
import type { BatchFilter } from "@/services/batch.service";
import type { BatchDTO, MedicineDTO, SupplierDTO } from "@/types/inventory";
import type { PaginatedResult } from "@/types/pagination";

interface StockManagerProps {
  initialData: PaginatedResult<BatchDTO>;
  medicines: MedicineDTO[];
  suppliers: SupplierDTO[];
}

const FILTERS: { label: string; value: BatchFilter }[] = [
  { label: "All", value: "all" },
  { label: "Healthy", value: "healthy" },
  { label: "Expiring (<=30d)", value: "expiring" },
  { label: "Expired", value: "expired" },
  { label: "Low Stock", value: "low_stock" },
];

export function StockManager({ initialData, medicines, suppliers }: StockManagerProps) {
  const [data, setData] = React.useState<PaginatedResult<BatchDTO>>(initialData);
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<BatchFilter>("all");
  const [addOpen, setAddOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<BatchDTO | null>(null);

  const loadBatches = React.useCallback(
    async (q: string, st: BatchFilter, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (st !== "all") params.set("status", st);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));
      const res = await fetch(`/api/admin/batches?${params.toString()}`);
      if (res.ok) setData((await res.json()) as PaginatedResult<BatchDTO>);
    },
    [initialData.limit]
  );

  const handleQuickAdjust = async (batch: BatchDTO, delta: number) => {
    const nextQty = Math.max(0, batch.quantity + delta);
    const res = await fetch(`/api/admin/batches/${batch.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: nextQty }),
    });
    if (!res.ok) {
      toast.error("Failed to adjust quantity");
      return;
    }
    await loadBatches(search, status, data.page);
  };

  const handleDelete = async (batch: BatchDTO) => {
    const res = await fetch(`/api/admin/batches/${batch.id}`, { method: "DELETE" });
    const body = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(body.error ?? "Failed to delete batch");
      return;
    }
    toast.success("Batch deleted");
    await loadBatches(search, status, data.page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock & Batches (FEFO)"
        subtitle="Batches sorted by earliest expiry date for First-Expired, First-Out fulfillment."
        action={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.5} /> Add Batch
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput value={search} onChange={(val) => { setSearch(val); void loadBatches(val, status, 1); }} placeholder="Search batch #, medicine, or supplier..." />
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <Button key={f.value} variant={status === f.value ? "primary" : "outline"} size="sm" onClick={() => { setStatus(f.value); void loadBatches(search, f.value, 1); }}>
              {f.label}
            </Button>
          ))}
        </div>
      </div>

      <BatchTable batches={data.items} onQuickAdjust={handleQuickAdjust} onEdit={setEditing} onDelete={handleDelete} />
      <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(p) => void loadBatches(search, status, p)} />

      <BatchFormModal isOpen={addOpen} onClose={() => setAddOpen(false)} medicines={medicines} suppliers={suppliers} onSaved={() => void loadBatches(search, status, 1)} />
      <BatchEditModal key={editing?.id ?? "none"} batch={editing} onClose={() => setEditing(null)} onSaved={() => void loadBatches(search, status, data.page)} />
    </div>
  );
}
