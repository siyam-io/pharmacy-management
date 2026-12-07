"use client";

import * as React from "react";
import { useFieldArray, useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { purchaseSchema, type PurchaseInput } from "@/lib/validations/purchase";
import { formatCurrency } from "@/lib/utils";
import type { MedicineDTO, SupplierDTO } from "@/types/inventory";

interface PurchaseFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  suppliers: SupplierDTO[];
  medicines: MedicineDTO[];
  onSaved: () => void;
}

export function PurchaseFormModal({ isOpen, onClose, suppliers, medicines, onSaved }: PurchaseFormModalProps) {
  const defaultItem = { medicineId: medicines[0]?.id ?? "", batchNumber: "", expiryDate: "", quantity: 10, unitCost: 10 };
  const { register, control, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<PurchaseInput>({
    resolver: zodResolver(purchaseSchema) as Resolver<PurchaseInput>,
    defaultValues: { supplierId: suppliers[0]?.id ?? "", note: "", items: [defaultItem] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const watchedItems = useWatch({ control, name: "items" }) ?? [];
  const grandTotal = watchedItems.reduce((sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.unitCost) || 0), 0);

  const onSubmit = async (values: PurchaseInput) => {
    const res = await fetch("/api/admin/purchases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to record purchase");
      return;
    }
    toast.success("Purchase recorded & batches stocked");
    reset({ supplierId: suppliers[0]?.id ?? "", note: "", items: [defaultItem] });
    onSaved();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="New Stock Purchase" description="Creates purchase invoice and stocks batches automatically." className="max-w-3xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Supplier" options={suppliers.map((s) => ({ label: s.name, value: s.id }))} error={errors.supplierId?.message} {...register("supplierId")} />
          <Input label="Note (Optional)" error={errors.note?.message} {...register("note")} />
        </div>
        <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
          {fields.map((field, index) => (
            <div key={field.id} className="grid gap-2 rounded-lg border border-border p-3 sm:grid-cols-12 items-end">
              <div className="sm:col-span-4">
                <Select label="Medicine" options={medicines.map((m) => ({ label: m.name, value: m.id }))} {...register(`items.${index}.medicineId`)} />
              </div>
              <div className="sm:col-span-2"><Input label="Batch #" {...register(`items.${index}.batchNumber`)} /></div>
              <div className="sm:col-span-2"><Input label="Expiry" type="date" {...register(`items.${index}.expiryDate`)} /></div>
              <div className="sm:col-span-1"><Input label="Qty" type="number" {...register(`items.${index}.quantity`)} /></div>
              <div className="sm:col-span-2"><Input label="Cost" type="number" step="0.01" {...register(`items.${index}.unitCost`)} /></div>
              <div className="sm:col-span-1 flex justify-end">
                <Button variant="ghost" size="sm" disabled={fields.length === 1} onClick={() => remove(index)} className="text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
          <Button variant="outline" size="sm" onClick={() => append(defaultItem)}>
            <Plus className="h-4 w-4" /> Add Row
          </Button>
          <p className="text-base font-bold text-foreground">Total: {formatCurrency(grandTotal)}</p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>Complete Purchase</Button>
        </div>
      </form>
    </Modal>
  );
}
