"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { CustomerEditModal } from "@/components/admin/customers/customer-edit-modal";
import { CustomerFormModal } from "@/components/admin/customers/customer-form-modal";
import { CustomerHistoryModal } from "@/components/admin/customers/customer-history-modal";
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
  const [editing, setEditing] = React.useState<CustomerDTO | null>(null);
  const [viewing, setViewing] = React.useState<CustomerDTO | null>(null);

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

  const handleToggleBlock = async (customer: CustomerDTO) => {
    const res = await fetch(`/api/admin/customers/${customer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !customer.isActive }),
    });
    if (!res.ok) {
      toast.error("Failed to update status");
      return;
    }
    toast.success(customer.isActive ? "Customer blocked" : "Customer unblocked");
    await loadCustomers(search, data.page);
  };

  const handleDelete = async (customer: CustomerDTO) => {
    const res = await fetch(`/api/admin/customers/${customer.id}`, { method: "DELETE" });
    const body = (await res.json()) as { error?: string };
    if (!res.ok) {
      toast.error(body.error ?? "Failed to delete customer");
      return;
    }
    toast.success("Customer deleted");
    await loadCustomers(search, data.page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        subtitle="Manage registered customers, account status, and lifetime spend."
        action={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" strokeWidth={1.5} /> Add Customer
          </Button>
        }
      />
      <SearchInput
        value={search}
        onChange={(val) => { setSearch(val); void loadCustomers(val, 1); }}
        placeholder="Search name, email, phone, or address..."
      />
      <CustomerTable
        customers={data.items}
        onView={setViewing}
        onEdit={setEditing}
        onToggleBlock={handleToggleBlock}
        onDelete={handleDelete}
      />
      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={(p) => void loadCustomers(search, p)}
      />
      <CustomerFormModal isOpen={modalOpen} onClose={() => setModalOpen(false)} onSaved={() => void loadCustomers(search, 1)} />
      <CustomerEditModal key={editing?.id ?? "none"} customer={editing} onClose={() => setEditing(null)} onSaved={() => void loadCustomers(search, data.page)} />
      <CustomerHistoryModal key={viewing?.id ?? "none"} customer={viewing} onClose={() => setViewing(null)} />
    </div>
  );
}
