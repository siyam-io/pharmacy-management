"use client";

import * as React from "react";
import { Users } from "lucide-react";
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
}

export function CustomerTable({ customers }: CustomerTableProps) {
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
          <TableHead>Address</TableHead>
          <TableHead className="text-right">Orders</TableHead>
          <TableHead className="text-right">Total Spent</TableHead>
          <TableHead>Joined</TableHead>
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
            <TableCell className="max-w-xs truncate text-muted-foreground">
              {c.address ?? "—"}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">{c.orderCount}</TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatCurrency(c.totalSpent)}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground tabular-nums">
              {new Date(c.createdAt).toLocaleDateString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
