"use client";

import * as React from "react";
import { Boxes, Minus, Pencil, Plus, Trash2 } from "lucide-react";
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
import type { BatchDTO } from "@/types/inventory";

interface BatchTableProps {
  batches: BatchDTO[];
  onQuickAdjust: (batch: BatchDTO, delta: number) => void;
  onEdit: (batch: BatchDTO) => void;
  onDelete: (batch: BatchDTO) => void;
}

function getBatchStatus(expiryIso: string) {
  const diffDays = (new Date(expiryIso).getTime() - Date.now()) / 86400000;
  if (diffDays <= 0) return { label: "Expired", dot: "bg-destructive", text: "text-destructive" };
  if (diffDays <= 30) return { label: "Expiring Soon", dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-400" };
  return { label: "Healthy", dot: "bg-primary", text: "text-foreground" };
}

export function BatchTable({ batches, onQuickAdjust, onEdit, onDelete }: BatchTableProps) {
  if (batches.length === 0) {
    return (
      <EmptyState
        icon={<Boxes className="h-5 w-5" strokeWidth={1.5} />}
        title="No matching batches"
        description="No medicine batches match the selected search or status filter."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Medicine</TableHead>
          <TableHead>Batch #</TableHead>
          <TableHead>Supplier</TableHead>
          <TableHead>Expiry</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Cost</TableHead>
          <TableHead className="text-right">Qty (Pcs)</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {batches.map((b) => {
          const status = getBatchStatus(b.expiryDate);
          return (
            <TableRow key={b.id}>
              <TableCell>
                <p className="font-medium text-foreground">{b.medicineName}</p>
                <p className="text-xs text-muted-foreground">{b.medicineSku}</p>
              </TableCell>
              <TableCell className="font-mono text-xs">{b.batchNumber}</TableCell>
              <TableCell className="text-muted-foreground">{b.supplierName ?? "Manual"}</TableCell>
              <TableCell className="text-xs tabular-nums">{new Date(b.expiryDate).toLocaleDateString()}</TableCell>
              <TableCell className="text-xs">
                <span className={`inline-flex items-center gap-1.5 ${status.text}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                  {status.label}
                </span>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatCurrency(b.purchasePrice)}</TableCell>
              <TableCell className="text-right">
                <div className="inline-flex items-center gap-1 tabular-nums">
                  <Button variant="outline" size="sm" disabled={b.quantity <= 0} onClick={() => onQuickAdjust(b, -1)} aria-label="Decrease stock">
                    <Minus className="h-3 w-3" strokeWidth={1.5} />
                  </Button>
                  <span className="min-w-10 text-center font-medium">{b.quantity}</span>
                  <Button variant="outline" size="sm" onClick={() => onQuickAdjust(b, 1)} aria-label="Increase stock">
                    <Plus className="h-3 w-3" strokeWidth={1.5} />
                  </Button>
                </div>
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onEdit(b)} aria-label="Edit" title="Edit Batch">
                    <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => onDelete(b)} aria-label="Delete" title="Delete Batch" className="text-destructive hover:text-destructive">
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
