"use client";

import * as React from "react";
import { Pencil, Trash2, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
        icon={<UserCog className="h-5 w-5" strokeWidth={1.5} />}
        title="No staff members found"
        description="Add pharmacists and staff members to manage pharmacy operations."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Role</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {staff.map((member) => (
          <TableRow key={member.id}>
            <TableCell>
              <p className="font-medium text-foreground">{member.name}</p>
              <p className="text-xs text-muted-foreground">{member.email}</p>
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">{member.role}</TableCell>
            <TableCell className="text-muted-foreground tabular-nums">
              {member.phone ?? "—"}
            </TableCell>
            <TableCell className="text-xs">
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <span className={`h-1.5 w-1.5 rounded-full ${member.isActive ? "bg-primary" : "bg-destructive"}`} />
                {member.isActive ? "Active" : "Inactive"}
              </span>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(member)} aria-label="Edit" title="Edit Staff">
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={member.id === currentUserId}
                  onClick={() => onDelete(member)}
                  aria-label="Delete"
                  title="Delete Staff"
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
