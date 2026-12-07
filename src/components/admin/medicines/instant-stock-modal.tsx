"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import type { MedicineDTO } from "@/types/inventory";

interface InstantStockModalProps {
  medicine: MedicineDTO | null;
  onClose: () => void;
  onSaved: () => void;
}

export function InstantStockModal({ medicine, onClose, onSaved }: InstantStockModalProps) {
  const canSplit = medicine?.unitType === "STRIP" && (medicine?.piecesPerStrip ?? 1) > 1;
  const [unitMode, setUnitMode] = React.useState<"PIECE" | "STRIP">(canSplit ? "STRIP" : "PIECE");
  const [qty, setQty] = React.useState(10);
  const [batchNumber, setBatchNumber] = React.useState(() => `INST-${Date.now().toString().slice(-6)}`);
  const [expiryDate, setExpiryDate] = React.useState(
    () => new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10)
  );
  const [purchasePrice, setPurchasePrice] = React.useState(
    medicine ? Number((medicine.sellingPrice * 0.75).toFixed(2)) : 10
  );
  const [saving, setSaving] = React.useState(false);

  if (!medicine) return null;

  const piecesToAdd = unitMode === "STRIP" ? qty * medicine.piecesPerStrip : qty;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          medicineId: medicine.id,
          batchNumber,
          expiryDate,
          purchasePrice,
          quantity: piecesToAdd,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        toast.error(data.error ?? "Failed to add stock");
        return;
      }
      toast.success(`Added ${piecesToAdd} pieces to ${medicine.name}`);
      onSaved();
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={Boolean(medicine)} onClose={onClose} title={`Instant Stock: ${medicine.name}`} description={`Current active stock: ${medicine.availableStock} pcs`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {canSplit && (
            <Select
              label="Add By"
              options={[
                { label: `Strips (${medicine.piecesPerStrip} pcs/strip)`, value: "STRIP" },
                { label: "Pieces", value: "PIECE" },
              ]}
              value={unitMode}
              onChange={(e) => setUnitMode(e.target.value as "PIECE" | "STRIP")}
            />
          )}
          <Input label={`Quantity (${unitMode.toLowerCase()}s)`} type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} required />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Input label="Batch #" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} required />
          <Input label="Expiry Date" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required />
          <Input label="Cost Price (BDT)" type="number" step="0.01" min={0.01} value={purchasePrice} onChange={(e) => setPurchasePrice(Number(e.target.value) || 0)} required />
        </div>
        <p className="text-xs text-muted-foreground tabular-nums">
          Total base pieces to stock: <span className="font-semibold text-foreground">{piecesToAdd} pcs</span>
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={saving}>Add Stock</Button>
        </div>
      </form>
    </Modal>
  );
}
