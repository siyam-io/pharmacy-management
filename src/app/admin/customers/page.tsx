import * as React from "react";
import { connection } from "next/server";
import { listCustomers } from "@/services/customer.service";
import { CustomerManager } from "@/components/admin/customers/customer-manager";

async function CustomersContent() {
  await connection();
  const initialCustomers = await listCustomers();
  return <CustomerManager initialCustomers={initialCustomers} />;
}

export default function AdminCustomersPage() {
  return (
    <React.Suspense
      fallback={<div className="h-64 animate-pulse rounded-xl border border-border bg-card" />}
    >
      <CustomersContent />
    </React.Suspense>
  );
}
