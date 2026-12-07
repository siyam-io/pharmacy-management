"use client";

import * as React from "react";
import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { PurchaseFormModal } from "@/components/admin/purchases/purchase-form-modal";
import { PurchaseTable } from "@/components/admin/purchases/purchase-table";
import { SupplierFormModal } from "@/components/admin/purchases/supplier-form-modal";
import type { MedicineDTO, PurchaseDTO, SupplierDTO } from "@/types/inventory";

interface PurchaseManagerProps {
  initialPurchases: PurchaseDTO[];
  initialSuppliers: SupplierDTO[];
  medicines: MedicineDTO[];
}

export function PurchaseManager({
  initialPurchases,
  initialSuppliers,
  medicines,
}: PurchaseManagerProps) {
  const [purchases, setPurchases] = React.useState<PurchaseDTO[]>(initialPurchases);
  const [suppliers, setSuppliers] = React.useState<SupplierDTO[]>(initialSuppliers);
  const [purchaseModalOpen, setPurchaseModalOpen] = React.useState(false);
  const [supplierModalOpen, setSupplierModalOpen] = React.useState(false);

  const refreshPurchases = async () => {
    const res = await fetch("/api/admin/purchases");
    if (res.ok) {
      const data = (await res.json()) as { purchases: PurchaseDTO[] };
      setPurchases(data.purchases);
    }
  };

  const refreshSuppliers = async () => {
    const res = await fetch("/api/admin/suppliers");
    if (res.ok) {
      const data = (await res.json()) as { suppliers: SupplierDTO[] };
      setSuppliers(data.suppliers);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Purchases & Suppliers"
        subtitle="Record supplier invoices and automatically stock FEFO medicine batches."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setSupplierModalOpen(true)}>
              <Building2 className="h-4 w-4" />
              Add Supplier
            </Button>
            <Button onClick={() => setPurchaseModalOpen(true)}>
              <Plus className="h-4 w-4" />
              New Purchase
            </Button>
          </div>
        }
      />

      <PurchaseTable purchases={purchases} />

      <SupplierFormModal
        isOpen={supplierModalOpen}
        onClose={() => setSupplierModalOpen(false)}
        onSaved={refreshSuppliers}
      />

      <PurchaseFormModal
        isOpen={purchaseModalOpen}
        onClose={() => setPurchaseModalOpen(false)}
        suppliers={suppliers}
        medicines={medicines}
        onSaved={refreshPurchases}
      />
    </div>
  );
}
