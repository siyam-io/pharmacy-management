"use client";

import * as React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/utils";
import type {
  ReportExpenseRow,
  ReportPurchaseRow,
  ReportSaleRow,
} from "@/types/reports";

export type ReportTab = "sales" | "purchases" | "expenses";

interface ReportTablesProps {
  activeTab: ReportTab;
  sales: ReportSaleRow[];
  purchases: ReportPurchaseRow[];
  expenses: ReportExpenseRow[];
}

export function ReportTables({
  activeTab,
  sales,
  purchases,
  expenses,
}: ReportTablesProps) {
  if (activeTab === "purchases") {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Invoice #</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead className="text-right">Items</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {purchases.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="font-mono text-xs font-medium text-foreground">{p.invoiceNo}</TableCell>
              <TableCell>{p.supplierName}</TableCell>
              <TableCell className="text-right tabular-nums">{p.itemCount}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">{formatCurrency(p.totalAmount)}</TableCell>
              <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(p.purchaseDate).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  if (activeTab === "expenses") {
    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses.map((e) => (
            <TableRow key={e.id}>
              <TableCell className="font-medium">{e.title}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{e.category}</TableCell>
              <TableCell className="text-right font-medium text-destructive tabular-nums">{formatCurrency(e.amount)}</TableCell>
              <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(e.expenseDate).toLocaleDateString()}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Invoice #</TableHead>
          <TableHead>Source</TableHead>
          <TableHead>Customer</TableHead>
          <TableHead>Method</TableHead>
          <TableHead className="text-right">Total</TableHead>
          <TableHead>Date</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sales.map((s) => (
          <TableRow key={s.id}>
            <TableCell className="font-mono text-xs font-medium text-foreground">{s.invoiceNo}</TableCell>
            <TableCell className="text-xs text-muted-foreground">{s.source}</TableCell>
            <TableCell>{s.customerName}</TableCell>
            <TableCell className="text-xs text-muted-foreground">{s.paymentMethod}</TableCell>
            <TableCell className="text-right font-medium tabular-nums">{formatCurrency(s.totalAmount)}</TableCell>
            <TableCell className="text-xs text-muted-foreground tabular-nums">{new Date(s.createdAt).toLocaleDateString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
