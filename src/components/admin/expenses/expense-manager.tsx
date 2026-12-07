"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { ExpenseFormModal } from "@/components/admin/expenses/expense-form-modal";
import { ExpenseTable } from "@/components/admin/expenses/expense-table";
import { formatCurrency } from "@/lib/utils";
import type { PaginatedResult } from "@/types/pagination";
import type { ExpenseDTO } from "@/types/sales";

interface ExpenseManagerProps {
  initialData: PaginatedResult<ExpenseDTO> & { totalAmount: number };
  canDelete: boolean;
}

export function ExpenseManager({ initialData, canDelete }: ExpenseManagerProps) {
  const [data, setData] = React.useState(initialData);
  const [search, setSearch] = React.useState("");
  const [category, setCategory] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingExpense, setEditingExpense] = React.useState<ExpenseDTO | null>(null);

  const loadExpenses = React.useCallback(
    async (q: string, cat: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (cat) params.set("category", cat);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));
      const res = await fetch(`/api/admin/expenses?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as PaginatedResult<ExpenseDTO> & { totalAmount: number });
      }
    },
    [initialData.limit]
  );

  const handleDelete = async (exp: ExpenseDTO) => {
    const res = await fetch(`/api/admin/expenses/${exp.id}`, { method: "DELETE" });
    const body = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(body.error ?? "Failed to delete expense");
      return;
    }
    toast.success("Expense deleted");
    await loadExpenses(search, category, data.page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expense Tracker"
        subtitle="Monitor operational costs and monthly pharmacy overheads."
        action={
          <Button onClick={() => { setEditingExpense(null); setModalOpen(true); }}>
            <Plus className="h-4 w-4" strokeWidth={1.5} /> Add Expense
          </Button>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(val) => { setSearch(val); void loadExpenses(val, category, 1); }}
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
              onChange={(e) => { setCategory(e.target.value); void loadExpenses(search, e.target.value, 1); }}
            />
          </div>
        </div>
        <Card>
          <CardContent className="px-4 py-2 text-sm tabular-nums">
            Total Filtered: <span className="font-semibold text-destructive">{formatCurrency(data.totalAmount)}</span>
          </CardContent>
        </Card>
      </div>

      <ExpenseTable
        expenses={data.items}
        canDelete={canDelete}
        onEdit={(exp) => { setEditingExpense(exp); setModalOpen(true); }}
        onDelete={handleDelete}
      />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={(p) => void loadExpenses(search, category, p)}
      />

      <ExpenseFormModal
        key={editingExpense?.id ?? "new"}
        isOpen={modalOpen}
        expense={editingExpense}
        onClose={() => { setModalOpen(false); setEditingExpense(null); }}
        onSaved={() => void loadExpenses(search, category, editingExpense ? data.page : 1)}
      />
    </div>
  );
}
