import * as React from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { listExpenses } from "@/services/expense.service";
import { ExpenseManager } from "@/components/admin/expenses/expense-manager";

async function ExpensesContent() {
  await connection();
  const user = await getCurrentUser();
  if (!user || user.role === "STAFF") {
    redirect("/admin");
  }
  const initialData = await listExpenses({ page: 1, limit: 15 });

  return (
    <ExpenseManager
      initialData={initialData}
      canDelete={user?.role === "ADMIN"}
    />
  );
}

export default function AdminExpensesPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}
    >
      <ExpensesContent />
    </React.Suspense>
  );
}
