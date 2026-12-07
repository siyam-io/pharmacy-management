"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/page-header";
import { StaffFormModal } from "@/components/admin/staff/staff-form-modal";
import { StaffTable } from "@/components/admin/staff/staff-table";
import type { SafeUser } from "@/types/auth";

interface StaffManagerProps {
  initialStaff: SafeUser[];
  currentUserId: string;
}

export function StaffManager({
  initialStaff,
  currentUserId,
}: StaffManagerProps) {
  const [staff, setStaff] = React.useState<SafeUser[]>(initialStaff);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [editingMember, setEditingMember] = React.useState<SafeUser | null>(
    null
  );

  const refreshStaff = async () => {
    const res = await fetch("/api/admin/staff");
    if (res.ok) {
      const data = (await res.json()) as { staff: SafeUser[] };
      setStaff(data.staff);
    }
  };

  const handleDelete = async (member: SafeUser) => {
    const res = await fetch(`/api/admin/staff/${member.id}`, {
      method: "DELETE",
    });
    const data = (await res.json()) as { error?: string };

    if (!res.ok) {
      toast.error(data.error ?? "Failed to remove staff");
      return;
    }

    toast.success(`${member.name} removed or deactivated`);
    await refreshStaff();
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

      <StaffTable
        staff={staff}
        currentUserId={currentUserId}
        onEdit={(member) => {
          setEditingMember(member);
          setModalOpen(true);
        }}
        onDelete={handleDelete}
      />

      <StaffFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        editingMember={editingMember}
        onSaved={refreshStaff}
      />
    </div>
  );
}
