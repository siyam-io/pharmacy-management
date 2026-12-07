"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { expenseSchema, type ExpenseInput } from "@/lib/validations/expense";
import type { ExpenseDTO } from "@/types/sales";

interface ExpenseFormModalProps {
  isOpen: boolean;
  expense?: ExpenseDTO | null;
  onClose: () => void;
  onSaved: () => void;
}

const EXPENSE_CATEGORIES = [
  { label: "Rent", value: "Rent" },
  { label: "Utilities", value: "Utilities" },
  { label: "Salaries", value: "Salaries" },
  { label: "Logistics", value: "Logistics" },
  { label: "Maintenance", value: "Maintenance" },
  { label: "Other", value: "Other" },
];

export function ExpenseFormModal({ isOpen, expense, onClose, onSaved }: ExpenseFormModalProps) {
  const isEditing = Boolean(expense);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseInput>({
    resolver: zodResolver(expenseSchema) as Resolver<ExpenseInput>,
    defaultValues: expense
      ? {
          title: expense.title,
          category: expense.category,
          amount: expense.amount,
          expenseDate: expense.expenseDate.slice(0, 10),
          note: expense.note ?? "",
        }
      : { category: "Utilities" },
  });

  const onSubmit = async (values: ExpenseInput) => {
    const res = await fetch(
      isEditing ? `/api/admin/expenses/${expense?.id}` : "/api/admin/expenses",
      {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      }
    );
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to save expense");
      return;
    }
    toast.success(isEditing ? "Expense updated" : "Expense recorded");
    if (!isEditing) reset({ category: "Utilities" });
    onSaved();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Edit Expense" : "Record Expense"}
      description="Log an operational expense for financial reporting."
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Title" error={errors.title?.message} {...register("title")} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Category" options={EXPENSE_CATEGORIES} error={errors.category?.message} {...register("category")} />
          <Input label="Amount (BDT)" type="number" step="0.01" error={errors.amount?.message} {...register("amount")} />
        </div>
        <Input label="Expense Date" type="date" error={errors.expenseDate?.message} {...register("expenseDate")} />
        <Textarea label="Note (Optional)" error={errors.note?.message} {...register("note")} />
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>Save Expense</Button>
        </div>
      </form>
    </Modal>
  );
}
