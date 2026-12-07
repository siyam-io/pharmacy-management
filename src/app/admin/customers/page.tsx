import * as React from "react";
import { connection } from "next/server";
import { listCustomers } from "@/services/customer.service";
import { CustomerManager } from "@/components/admin/customers/customer-manager";

async function CustomersContent() {
  await connection();
  const initialData = await listCustomers({ page: 1, limit: 15 });
  return <CustomerManager initialData={initialData} />;
}

export default function AdminCustomersPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}
    >
      <CustomersContent />
    </React.Suspense>
  );
}
