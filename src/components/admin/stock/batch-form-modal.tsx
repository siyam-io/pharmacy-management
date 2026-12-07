"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { batchCreateSchema, type BatchCreateInput } from "@/lib/validations/batch";
import type { MedicineDTO, SupplierDTO } from "@/types/inventory";

interface BatchFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  medicines: MedicineDTO[];
  suppliers: SupplierDTO[];
  onSaved: () => void;
}

export function BatchFormModal({
  isOpen,
  onClose,
  medicines,
  suppliers,
  onSaved,
}: BatchFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<BatchCreateInput>({
    resolver: zodResolver(batchCreateSchema) as Resolver<BatchCreateInput>,
    defaultValues: { medicineId: medicines[0]?.id ?? "", supplierId: "" },
  });

  const onSubmit = async (values: BatchCreateInput) => {
    const res = await fetch("/api/admin/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to add batch");
      return;
    }
    toast.success("Batch added to inventory");
    reset();
    onSaved();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Standalone Batch"
      description="Record a new batch directly into FEFO inventory."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Select
          label="Medicine"
          options={medicines.map((m) => ({ label: `${m.name} (${m.sku})`, value: m.id }))}
          error={errors.medicineId?.message}
          {...register("medicineId")}
        />
        <Select
          label="Supplier (Optional)"
          options={[
            { label: "None / Manual Entry", value: "" },
            ...suppliers.map((s) => ({ label: s.name, value: s.id })),
          ]}
          {...register("supplierId")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Batch Number" error={errors.batchNumber?.message} {...register("batchNumber")} />
          <Input label="Expiry Date" type="date" error={errors.expiryDate?.message} {...register("expiryDate")} />
          <Input label="Purchase Price (BDT)" type="number" step="0.01" error={errors.purchasePrice?.message} {...register("purchasePrice")} />
          <Input label="Quantity" type="number" error={errors.quantity?.message} {...register("quantity")} />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>Add Batch</Button>
        </div>
      </form>
    </Modal>
  );
}
