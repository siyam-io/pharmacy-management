"use client";

import * as React from "react";
import { Pencil, Trash2, UserCog } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { SafeUser } from "@/types/auth";

interface StaffTableProps {
  staff: SafeUser[];
  currentUserId: string;
  onEdit: (member: SafeUser) => void;
  onDelete: (member: SafeUser) => void;
}

export function StaffTable({
  staff,
  currentUserId,
  onEdit,
  onDelete,
}: StaffTableProps) {
  if (staff.length === 0) {
    return (
      <EmptyState
        icon={<UserCog className="h-6 w-6" />}
        title="No staff members found"
        description="Add pharmacists and staff members to manage pharmacy operations."
      />
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-border bg-muted/50 text-xs uppercase text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Phone</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 text-right font-medium">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {staff.map((member) => (
            <tr key={member.id} className="hover:bg-muted/30">
              <td className="px-4 py-3">
                <p className="font-medium text-foreground">{member.name}</p>
                <p className="text-xs text-muted-foreground">{member.email}</p>
              </td>
              <td className="px-4 py-3">
                <Badge variant={member.role === "ADMIN" ? "info" : "default"}>
                  {member.role}
                </Badge>
              </td>
              <td className="px-4 py-3 text-muted-foreground">
                {member.phone ?? "—"}
              </td>
              <td className="px-4 py-3">
                <Badge variant={member.isActive ? "success" : "danger"}>
                  {member.isActive ? "Active" : "Inactive"}
                </Badge>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(member)}
                    aria-label={`Edit ${member.name}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={member.id === currentUserId}
                    onClick={() => onDelete(member)}
                    aria-label={`Delete ${member.name}`}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
