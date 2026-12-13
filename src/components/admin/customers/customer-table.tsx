"use client";

import * as React from "react";
import { Ban, Eye, Pencil, ShieldCheck, Trash2, Users } from "lucide-react";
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
  onView: (customer: CustomerDTO) => void;
  onEdit: (customer: CustomerDTO) => void;
  onToggleBlock: (customer: CustomerDTO) => void;
  onDelete: (customer: CustomerDTO) => void;
}

export function CustomerTable({ customers, onView, onEdit, onToggleBlock, onDelete }: CustomerTableProps) {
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
                <Button variant="ghost" size="sm" onClick={() => onView(c)} aria-label="View" title="View Purchase History">
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onEdit(c)} aria-label="Edit" title="Edit Customer">
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onToggleBlock(c)}
                  aria-label={c.isActive ? "Block" : "Unblock"}
                  title={c.isActive ? "Block Customer" : "Unblock Customer"}
                >
                  {c.isActive ? (
                    <Ban className="h-3.5 w-3.5" strokeWidth={1.5} />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" strokeWidth={1.5} />
                  )}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(c)} aria-label="Delete" title="Delete Customer" className="text-destructive hover:text-destructive">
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
