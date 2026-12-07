"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { CustomerFormModal } from "@/components/admin/customers/customer-form-modal";
import { CustomerTable } from "@/components/admin/customers/customer-table";
import type { PaginatedResult } from "@/types/pagination";
import type { CustomerDTO } from "@/types/sales";

interface CustomerManagerProps {
  initialData: PaginatedResult<CustomerDTO>;
}

export function CustomerManager({ initialData }: CustomerManagerProps) {
  const [data, setData] = React.useState<PaginatedResult<CustomerDTO>>(initialData);
  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);

  const loadCustomers = React.useCallback(
    async (q: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));
      const res = await fetch(`/api/admin/customers?${params.toString()}`);
      if (res.ok) setData((await res.json()) as PaginatedResult<CustomerDTO>);
    },
    [initialData.limit]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="View registered customers, order counts, and lifetime spend."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Add Customer
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          void loadCustomers(val, 1);
        }}
        placeholder="Search name, email, phone, or address..."
      />

      <CustomerTable customers={data.items} />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={(p) => void loadCustomers(search, p)}
      />

      <CustomerFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => void loadCustomers(search, data.page)}
      />
    </div>
  );
}
