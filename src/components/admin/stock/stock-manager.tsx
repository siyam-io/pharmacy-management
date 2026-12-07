"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PageHeader } from "@/components/ui/page-header";
import { BatchFormModal } from "@/components/admin/stock/batch-form-modal";
import { BatchTable } from "@/components/admin/stock/batch-table";
import type { BatchFilter } from "@/services/batch.service";
import type { BatchDTO, MedicineDTO, SupplierDTO } from "@/types/inventory";

interface StockManagerProps {
  initialBatches: BatchDTO[];
  medicines: MedicineDTO[];
  suppliers: SupplierDTO[];
}

const FILTERS: { label: string; value: BatchFilter }[] = [
  { label: "All Batches", value: "all" },
  { label: "Expiring (≤30d)", value: "expiring" },
  { label: "Expired", value: "expired" },
  { label: "Low Stock", value: "low_stock" },
];

export function StockManager({ initialBatches, medicines, suppliers }: StockManagerProps) {
  const [batches, setBatches] = React.useState<BatchDTO[]>(initialBatches);
  const [filter, setFilter] = React.useState<BatchFilter>("all");
  const [addOpen, setAddOpen] = React.useState(false);
  const [adjusting, setAdjusting] = React.useState<BatchDTO | null>(null);
  const [adjustQty, setAdjustQty] = React.useState(0);

  const loadBatches = React.useCallback(async (activeFilter: BatchFilter) => {
    const res = await fetch(`/api/admin/batches?filter=${activeFilter}`);
    if (res.ok) {
      const data = (await res.json()) as { batches: BatchDTO[] };
      setBatches(data.batches);
    }
  }, []);

  const handleFilterChange = (next: BatchFilter) => {
    setFilter(next);
    void loadBatches(next);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjusting) return;
    const res = await fetch(`/api/admin/batches/${adjusting.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity: adjustQty }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to adjust quantity");
      return;
    }
    toast.success("Batch quantity updated");
    setAdjusting(null);
    await loadBatches(filter);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stock & Batches (FEFO)"
        subtitle="Batches sorted by earliest expiry date for First-Expired, First-Out fulfillment."
        action={
          <Button onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Batch
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.value}
            variant={filter === f.value ? "primary" : "outline"}
            size="sm"
            onClick={() => handleFilterChange(f.value)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <BatchTable
        batches={batches}
        onAdjust={(batch) => {
          setAdjusting(batch);
          setAdjustQty(batch.quantity);
        }}
      />

      <BatchFormModal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        medicines={medicines}
        suppliers={suppliers}
        onSaved={() => loadBatches(filter)}
      />

      <Modal
        isOpen={Boolean(adjusting)}
        onClose={() => setAdjusting(null)}
        title={`Adjust Stock: ${adjusting?.batchNumber ?? ""}`}
        description={adjusting?.medicineName}
      >
        <form onSubmit={handleSaveAdjustment} className="space-y-4">
          <Input
            label="Available Quantity"
            type="number"
            min={0}
            value={adjustQty}
            onChange={(e) => setAdjustQty(Number(e.target.value))}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setAdjusting(null)}>Cancel</Button>
            <Button type="submit">Save Quantity</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
