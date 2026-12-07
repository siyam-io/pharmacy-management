"use client";

import * as React from "react";
import { Eye, Receipt } from "lucide-react";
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
import type { SaleDTO } from "@/types/sales";

interface SalesTableProps {
  sales: SaleDTO[];
  onView: (sale: SaleDTO) => void;
}

export function SalesTable({ sales, onView }: SalesTableProps) {
  if (sales.length === 0) {
    return (
      <EmptyState
        icon={<Receipt className="h-6 w-6" />}
        title="No sales found"
        description="Sales from POS and the online storefront will appear here."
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
          <TableHead>Total</TableHead>
          <TableHead>Date</TableHead>
          <TableHead className="text-right">View</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((sale) => (
          <TableRow key={sale.id}>
            <TableCell className="font-mono text-xs font-semibold text-primary">
              {sale.invoiceNo}
            </TableCell>
            <TableCell>
              <Badge variant={sale.source === "POS" ? "info" : "default"}>
                {sale.source}
              </Badge>
            </TableCell>
            <TableCell>
              <p className="font-medium text-foreground">
                {sale.customerName ?? "Walk-in"}
              </p>
              {sale.customerPhone && (
                <p className="text-xs text-muted-foreground">{sale.customerPhone}</p>
              )}
            </TableCell>
            <TableCell>
              <Badge variant={sale.paymentStatus === "PAID" ? "success" : "warning"}>
                {sale.paymentMethod} • {sale.paymentStatus}
              </Badge>
            </TableCell>
            <TableCell>
              <Badge variant={sale.orderStatus === "DELIVERED" ? "success" : "default"}>
                {sale.orderStatus}
              </Badge>
            </TableCell>
            <TableCell className="font-semibold">
              {formatCurrency(sale.totalAmount)}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {new Date(sale.createdAt).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-right">
              <Button variant="ghost" size="sm" onClick={() => onView(sale)}>
                <Eye className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
