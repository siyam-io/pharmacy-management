"use client";

import * as React from "react";
import { Boxes, SlidersHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
  onAdjust: (batch: BatchDTO) => void;
}

function getBatchStatus(expiryIso: string) {
  const now = new Date();
  const expiry = new Date(expiryIso);
  const diffDays = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  if (diffDays <= 0) return { label: "Expired", variant: "danger" as const };
  if (diffDays <= 30) return { label: "Expiring Soon", variant: "warning" as const };
  return { label: "Healthy", variant: "success" as const };
}

export function BatchTable({ batches, onAdjust }: BatchTableProps) {
  if (batches.length === 0) {
    return (
      <EmptyState
        icon={<Boxes className="h-6 w-6" />}
        title="No matching batches"
        description="No medicine batches match the selected filter."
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
          <TableHead>Cost</TableHead>
          <TableHead>Qty</TableHead>
          <TableHead className="text-right">Adjust</TableHead>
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
              <TableCell className="text-muted-foreground">
                {b.supplierName ?? "Manual"}
              </TableCell>
              <TableCell className="text-xs">
                {new Date(b.expiryDate).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <Badge variant={status.variant}>{status.label}</Badge>
              </TableCell>
              <TableCell>{formatCurrency(b.purchasePrice)}</TableCell>
              <TableCell className="font-semibold">
                {b.quantity} / {b.initialQuantity}
              </TableCell>
              <TableCell className="text-right">
                <Button variant="ghost" size="sm" onClick={() => onAdjust(b)}>
                  <SlidersHorizontal className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
