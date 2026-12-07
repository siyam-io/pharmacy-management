"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { SearchInput } from "@/components/ui/search-input";
import { CustomerFormModal } from "@/components/admin/customers/customer-form-modal";
import { CustomerTable } from "@/components/admin/customers/customer-table";
import type { CustomerDTO } from "@/types/sales";

interface CustomerManagerProps {
  initialCustomers: CustomerDTO[];
}

export function CustomerManager({ initialCustomers }: CustomerManagerProps) {
  const [customers, setCustomers] = React.useState<CustomerDTO[]>(initialCustomers);
  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);

  const loadCustomers = React.useCallback(async (q: string) => {
    const params = q ? `?search=${encodeURIComponent(q)}` : "";
    const res = await fetch(`/api/admin/customers${params}`);
    if (res.ok) {
      const data = (await res.json()) as { customers: CustomerDTO[] };
      setCustomers(data.customers);
    }
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="View registered customers, order counts, and lifetime spend."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Customer
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          void loadCustomers(val);
        }}
        placeholder="Search name, email, or phone..."
      />

      <CustomerTable customers={customers} />

      <CustomerFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadCustomers(search)}
      />
    </div>
  );
}
