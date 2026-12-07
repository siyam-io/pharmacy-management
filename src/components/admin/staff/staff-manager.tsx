"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { StaffFormModal } from "@/components/admin/staff/staff-form-modal";
import { StaffTable } from "@/components/admin/staff/staff-table";
import type { SafeUser } from "@/types/auth";
import type { PaginatedResult } from "@/types/pagination";

interface StaffManagerProps {
  initialData: PaginatedResult<SafeUser>;
  currentUserId: string;
}

export function StaffManager({
  initialData,
  currentUserId,
}: StaffManagerProps) {
  const [data, setData] = React.useState<PaginatedResult<SafeUser>>(initialData);
  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingMember, setEditingMember] = React.useState<SafeUser | null>(
    null
  );

  const loadStaff = React.useCallback(
    async (q: string, p: number) => {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      params.set("page", String(p));
      params.set("limit", String(initialData.limit));
      const res = await fetch(`/api/admin/staff?${params.toString()}`);
      if (res.ok) {
        setData((await res.json()) as PaginatedResult<SafeUser>);
      }
    },
    [initialData.limit]
  );

  const handleDelete = async (member: SafeUser) => {
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: "DELETE",
    });
    const body = (await res.json()) as { error?: string };

    if (!res.ok) {
      toast.error(body.error ?? "Failed to remove staff");
      return;
    }

    toast.success(`${member.name} removed or deactivated`);
    await loadStaff(search, data.page);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff Management"
        subtitle="Manage pharmacy administrators, pharmacists, and counter staff."
        action={
          <Button
            onClick={() => {
              setEditingMember(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Staff
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={(val) => {
          setSearch(val);
          void loadStaff(val, 1);
        }}
        placeholder="Search staff by name, email, or phone..."
      />

      <StaffTable
        staff={data.items}
        currentUserId={currentUserId}
        onEdit={(member) => {
          setEditingMember(member);
          setModalOpen(true);
        }}
        onDelete={handleDelete}
      />

      <Pagination
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        limit={data.limit}
        onPageChange={(p) => void loadStaff(search, p)}
      />

      <StaffFormModal
        key={editingMember?.id ?? "new"}
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingMember={editingMember}
        onSaved={() => void loadStaff(search, data.page)}
      />
    </div>
  );
}
