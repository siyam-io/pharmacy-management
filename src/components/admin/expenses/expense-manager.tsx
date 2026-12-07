"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { ExpenseFormModal } from "@/components/admin/expenses/expense-form-modal";
import { ExpenseTable } from "@/components/admin/expenses/expense-table";
import { formatCurrency } from "@/lib/utils";
import type { ExpenseDTO } from "@/types/sales";

interface ExpenseManagerProps {
  initialExpenses: ExpenseDTO[];
  initialTotal: number;
  canDelete: boolean;
}

export function ExpenseManager({
  initialExpenses,
  initialTotal,
  canDelete,
}: ExpenseManagerProps) {
  const [expenses, setExpenses] = React.useState<ExpenseDTO[]>(initialExpenses);
  const [total, setTotal] = React.useState(initialTotal);
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);

  const loadExpenses = React.useCallback(async (q: string, cat: string) => {
    const params = new URLSearchParams();
    if (q) params.set("search", q);
    if (cat) params.set("category", cat);
    const res = await fetch(`/api/admin/expenses?${params.toString()}`);
    if (res.ok) {
      const data = (await res.json()) as { expenses: ExpenseDTO[]; totalAmount: number };
      setExpenses(data.expenses);
      setTotal(data.totalAmount);
    }
  }, []);

  const handleDelete = async (exp: ExpenseDTO) => {
    const res = await fetch(`/api/admin/expenses/${exp.id}`, { method: "DELETE" });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(data.error ?? "Failed to delete expense");
      return;
    }
    toast.success("Expense deleted");
    await loadExpenses(search, category);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expense Tracker"
        subtitle="Monitor operational costs and monthly pharmacy overheads."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Expense
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(val) => { setSearch(val); void loadExpenses(val, category); }}
            placeholder="Search expense title..."
          />
          <div className="w-full sm:w-48">
            <Select
              options={[
                { label: "All Categories", value: "" },
                { label: "Rent", value: "Rent" },
                { label: "Utilities", value: "Utilities" },
                { label: "Salaries", value: "Salaries" },
                { label: "Logistics", value: "Logistics" },
                { label: "Maintenance", value: "Maintenance" },
                { label: "Other", value: "Other" },
              ]}
              value={category}
              onChange={(e) => { setCategory(e.target.value); void loadExpenses(search, e.target.value); }}
            />
          </div>
        </div>
        <Card>
          <CardContent className="px-4 py-2.5 text-sm">
            Total Expenses: <span className="font-bold text-destructive">{formatCurrency(total)}</span>
          </CardContent>
        </Card>
      </div>

      <ExpenseTable expenses={expenses} canDelete={canDelete} onDelete={handleDelete} />
      <ExpenseFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadExpenses(search, category)}
      />
    </div>
  );
}
