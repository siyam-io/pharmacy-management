"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Pencil, Receipt } from "lucide-react";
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
import type { SaleDTO } from "@/types/sales";

interface SalesTableProps {
  sales: SaleDTO[];
  onView: (sale: SaleDTO) => void;
}

export function SalesTable({ sales, onView }: SalesTableProps) {
  if (sales.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="h-5 w-5" strokeWidth={1.5} />}
        title="No sales found"
        description="No sales match the current search or filter criteria."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Payment</TableHead>
          <TableHead>Order Status</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell className="font-mono text-xs font-medium text-foreground">
              {sale.invoiceNo}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">{sale.source}</TableCell>
            <TableCell>
              <p className="font-medium text-foreground">{sale.customerName ?? "Walk-in"}</p>
              {sale.customerPhone && (
                <p className="text-xs text-muted-foreground tabular-nums">{sale.customerPhone}</p>
              )}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {sale.paymentMethod} ·{" "}
              <span className={sale.paymentStatus === "FAILED" ? "text-destructive" : "text-foreground"}>
                {sale.paymentStatus}
              </span>
            </TableCell>
            <TableCell className="text-xs">
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    sale.orderStatus === "CANCELLED"
                      ? "bg-destructive"
                      : sale.orderStatus === "DELIVERED"
                        ? "bg-primary"
                        : "bg-muted-foreground"
                  }`}
                />
                {sale.orderStatus}
              </span>
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {formatCurrency(sale.totalAmount)}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground tabular-nums">
              {new Date(sale.createdAt).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-right">
              <div className="inline-flex items-center gap-1">
                {sale.orderStatus !== "DELIVERED" && (
                  <Link href={`/admin/pos?editSaleId=${sale.id}`} aria-label="Edit in POS" title="Edit Order in POS">
                    <Button variant="ghost" size="sm" aria-label="Edit in POS">
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={() => onView(sale)} aria-label="View" title="View / Edit Sale">
                  <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
