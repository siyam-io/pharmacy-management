"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { PurchaseEditModal } from "@/components/admin/purchases/purchase-edit-modal";
import { PurchaseFormModal } from "@/components/admin/purchases/purchase-form-modal";
import { PurchaseTable } from "@/components/admin/purchases/purchase-table";
import { SupplierFormModal } from "@/components/admin/purchases/supplier-form-modal";
import type { MedicineDTO, PurchaseDTO, SupplierDTO } from "@/types/inventory";
import type { PaginatedResult } from "@/types/pagination";

interface PurchaseManagerProps {
  initialData: PaginatedResult<PurchaseDTO>;
  initialSuppliers: SupplierDTO[];
  medicines: MedicineDTO[];
}

export function PurchaseManager({ initialData, initialSuppliers, medicines }: PurchaseManagerProps) {
  const [data, setData] = React.useState<PaginatedResult<PurchaseDTO>>(initialData);
  const [suppliers, setSuppliers] = React.useState<SupplierDTO[]>(initialSuppliers);
  const [search, setSearch] = React.useState("");
  const [purchaseModalOpen, setPurchaseModalOpen] = React.useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<PurchaseDTO | null>(null);

  const loadPurchases = React.useCallback(
    async (q: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));
      const res = await fetch(`/api/admin/purchases?${params.toString()}`);
      if (res.ok) setData((await res.json()) as PaginatedResult<PurchaseDTO>);
    },
    [initialData.limit]
  );

  const refreshSuppliers = async () => {
    const res = await fetch("/api/admin/suppliers");
    if (res.ok) {
      const body = (await res.json()) as { suppliers: SupplierDTO[] };
      setSuppliers(body.suppliers);
    }
  };

  const handleDelete = async (purchase: PurchaseDTO) => {
    const res = await fetch(`/api/admin/purchases/${purchase.id}`, { method: "DELETE" });
    const body = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(body.error ?? "Failed to delete purchase");
      return;
    }
    toast.success("Purchase deleted & batches rolled back");
    await loadPurchases(search, data.page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases & Suppliers"
        subtitle="Record supplier invoices and automatically stock FEFO medicine batches."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setSupplierModalOpen(true)}>Add Supplier</Button>
            <Button onClick={() => setPurchaseModalOpen(true)}>
              <Plus className="h-4 w-4" strokeWidth={1.5} /> New Purchase
            </Button>
          </div>
        }
      />

      <SearchInput value={search} onChange={(val) => { setSearch(val); void loadPurchases(val, 1); }} placeholder="Search invoice # or supplier..." />

      <PurchaseTable purchases={data.items} onEdit={setEditing} onDelete={handleDelete} />
      <Pagination page={data.page} totalPages={data.totalPages} total={data.total} limit={data.limit} onPageChange={(p) => void loadPurchases(search, p)} />

      <SupplierFormModal isOpen={supplierModalOpen} onClose={() => setSupplierModalOpen(false)} onSaved={refreshSuppliers} />
      <PurchaseFormModal isOpen={purchaseModalOpen} onClose={() => setPurchaseModalOpen(false)} suppliers={suppliers} medicines={medicines} onSaved={() => void loadPurchases(search, 1)} />
      <PurchaseEditModal key={editing?.id ?? "none"} purchase={editing} suppliers={suppliers} onClose={() => setEditing(null)} onSaved={() => void loadPurchases(search, data.page)} />
    </div>
  );
}
