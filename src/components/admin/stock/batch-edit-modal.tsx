"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { BatchDTO } from "@/types/inventory";

interface BatchEditModalProps {
  batch: BatchDTO | null;
  onClose: () => void;
  onSaved: () => void;
}

export function BatchEditModal({ batch, onClose, onSaved }: BatchEditModalProps) {
  const [batchNumber, setBatchNumber] = React.useState(batch?.batchNumber ?? "");
  const [expiryDate, setExpiryDate] = React.useState(batch ? batch.expiryDate.slice(0, 10) : "");
  const [purchasePrice, setPurchasePrice] = React.useState(batch?.purchasePrice ?? 0);
  const [quantity, setQuantity] = React.useState(batch?.quantity ?? 0);
  const [saving, setSaving] = React.useState(false);

  if (!batch) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/batches/${batch.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ batchNumber, expiryDate, purchasePrice, quantity }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to update batch");
        return;
      }
      toast.success("Batch updated");
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(batch)} onClose={onClose} title={`Edit Batch ${batch.batchNumber}`} description={batch.medicineName}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input label="Batch Number" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} required />
          <Input label="Expiry Date" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required />
          <Input label="Purchase Price (BDT)" type="number" step="0.01" min={0.01} value={purchasePrice} onChange={(e) => setPurchasePrice(Number(e.target.value) || 0)} required />
          <Input label="Quantity (Pieces)" type="number" min={0} value={quantity} onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))} required />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={saving}>Save Batch</Button>
        </div>
      </form>
    </Modal>
  );
}
