"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { supplierSchema, type SupplierInput } from "@/lib/validations/purchase";

interface SupplierFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export function SupplierFormModal({
  isOpen,
  onClose,
  onSaved,
}: SupplierFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SupplierInput>({
    resolver: zodResolver(supplierSchema),
  });

  const onSubmit = async (values: SupplierInput) => {
    const res = await fetch("/api/admin/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to create supplier");
      return;
    }
    toast.success("Supplier added");
    reset();
    onSaved();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Quick Add Supplier"
      description="Register a pharmaceutical manufacturer or distributor."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Supplier Name" error={errors.name?.message} {...register("name")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Contact Person" error={errors.contactPerson?.message} {...register("contactPerson")} />
          <Input label="Phone" error={errors.phone?.message} {...register("phone")} />
        </div>
        <Input label="Email" type="email" error={errors.email?.message} {...register("email")} />
        <Input label="Address" error={errors.address?.message} {...register("address")} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>Save Supplier</Button>
        </div>
      </form>
    </Modal>
  );
}
