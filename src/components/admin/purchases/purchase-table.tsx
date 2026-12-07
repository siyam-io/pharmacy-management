"use client";

import * as React from "react";
import { ClipboardList, Pencil, Trash2 } from "lucide-react";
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
import type { PurchaseDTO } from "@/types/inventory";

interface PurchaseTableProps {
  purchases: PurchaseDTO[];
  onEdit: (purchase: PurchaseDTO) => void;
  onDelete: (purchase: PurchaseDTO) => void;
}

export function PurchaseTable({ purchases, onEdit, onDelete }: PurchaseTableProps) {
  if (purchases.length === 0) {
    return (
      <EmptyState
        icon={<ClipboardList className="h-5 w-5" strokeWidth={1.5} />}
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
          <TableHead className="text-right">Items</TableHead>
          <TableHead className="text-right">Total Amount</TableHead>
          <TableHead>Recorded By</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {purchases.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="font-mono text-xs font-medium text-foreground">{p.invoiceNo}</TableCell>
            <TableCell className="font-medium text-foreground">{p.supplierName}</TableCell>
            <TableCell className="text-right text-xs text-muted-foreground tabular-nums">{p.itemCount}</TableCell>
            <TableCell className="text-right font-medium tabular-nums">{formatCurrency(p.totalAmount)}</TableCell>
            <TableCell className="text-muted-foreground">{p.createdByName}</TableCell>
            <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(p.purchaseDate).toLocaleDateString()}</TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(p)} aria-label="Edit" title="Edit Purchase">
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => onDelete(p)} aria-label="Delete" title="Delete Purchase" className="text-destructive hover:text-destructive">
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
