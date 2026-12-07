"use client";

import * as React from "react";
import { ClipboardList } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import type { PurchaseDTO } from "@/types/inventory";

interface PurchaseTableProps {
  purchases: PurchaseDTO[];
}

export function PurchaseTable({ purchases }: PurchaseTableProps) {
  if (purchases.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-6 w-6" />}
        title="No purchases recorded"
        description="Record a supplier purchase to automatically add medicine batches to inventory."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice #</TableHead>
          <TableHead>Supplier</TableHead>
          <TableHead>Items</TableHead>
          <TableHead>Total Amount</TableHead>
          <TableHead>Recorded By</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {purchases.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-mono text-xs font-semibold text-primary">
              {p.invoiceNo}
            </TableCell>
            <TableCell className="font-medium text-foreground">
              {p.supplierName}
            </TableCell>
            <TableCell>
              <Badge variant="info">{p.itemCount} items</Badge>
            </TableCell>
            <TableCell className="font-semibold">
              {formatCurrency(p.totalAmount)}
            </TableCell>
            <TableCell className="text-muted-foreground">{p.createdByName}</TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {new Date(p.purchaseDate).toLocaleDateString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
