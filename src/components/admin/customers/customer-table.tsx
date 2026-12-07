"use client";

import * as React from "react";
import { Users } from "lucide-react";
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
import { formatCurrency } from "@/lib/utils";
import type { CustomerDTO } from "@/types/sales";

interface CustomerTableProps {
  customers: CustomerDTO[];
  onEdit: (customer: CustomerDTO) => void;
  onToggleBlock: (customer: CustomerDTO) => void;
  onDelete: (customer: CustomerDTO) => void;
}

export function CustomerTable({ customers, onEdit, onToggleBlock, onDelete }: CustomerTableProps) {
  if (customers.length === 0) {
    return (
      <EmptyState
        icon={<Users className="h-5 w-5" strokeWidth={1.5} />}
        title="No customers found"
        description="Registered online customers and counter accounts will appear here."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Customer</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Orders</TableHead>
          <TableHead className="text-right">Total Spent</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {customers.map((c) => (
          <TableRow key={c.id}>
            <TableCell>
              <p className="font-medium text-foreground">{c.name}</p>
              <p className="text-xs text-muted-foreground">{c.email}</p>
            </TableCell>
            <TableCell className="text-muted-foreground tabular-nums">{c.phone ?? "—"}</TableCell>
            <TableCell className="text-xs">
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <span className={`h-1.5 w-1.5 rounded-full ${c.isActive ? "bg-primary" : "bg-destructive"}`} />
                {c.isActive ? "Active" : "Blocked"}
              </span>
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">{c.orderCount}</TableCell>
            <TableCell className="text-right font-medium tabular-nums">{formatCurrency(c.totalSpent)}</TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(c)}>Edit</Button>
                <Button variant="ghost" size="sm" onClick={() => onToggleBlock(c)}>
                  {c.isActive ? "Block" : "Unblock"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(c)} className="text-destructive hover:text-destructive">
                  Delete
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
