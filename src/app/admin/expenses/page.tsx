import * as React from "react";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listExpenses } from "@/services/expense.service";
import { ExpenseManager } from "@/components/admin/expenses/expense-manager";

async function ExpensesContent() {
  await connection();
  const [user, data] = await Promise.all([getCurrentUser(), listExpenses()]);

  return (
    <ExpenseManager
      initialExpenses={data.expenses}
      initialTotal={data.totalAmount}
      canDelete={user?.role === "ADMIN"}
    />
  );
}

export default function AdminExpensesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <ExpensesContent />
    </React.Suspense>
  );
}
