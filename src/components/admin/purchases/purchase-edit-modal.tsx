"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import type { PurchaseDTO, SupplierDTO } from "@/types/inventory";

interface PurchaseEditModalProps {
  purchase: PurchaseDTO | null;
  suppliers: SupplierDTO[];
  onClose: () => void;
  onSaved: () => void;
}

export function PurchaseEditModal({ purchase, suppliers, onClose, onSaved }: PurchaseEditModalProps) {
  const [supplierId, setSupplierId] = React.useState(purchase?.supplierId ?? "");
  const [purchaseDate, setPurchaseDate] = React.useState(purchase ? purchase.purchaseDate.slice(0, 10) : "");
  const [note, setNote] = React.useState(purchase?.note ?? "");
  const [saving, setSaving] = React.useState(false);

  if (!purchase) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/purchases/${purchase.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId, purchaseDate, note }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update purchase");
        return;
      }
      toast.success("Purchase updated");
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(purchase)} onClose={onClose} title={`Edit Purchase ${purchase.invoiceNo}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Select label="Supplier" options={suppliers.map((s) => ({ label: s.name, value: s.id }))} value={supplierId} onChange={(e) => setSupplierId(e.target.value)} />
        <Input label="Purchase Date" type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} required />
        <Input label="Note" value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={saving}>Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
}
