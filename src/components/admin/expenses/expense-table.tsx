"use client";

import * as React from "react";
import { Pencil, Trash2, Wallet } from "lucide-react";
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
import type { ExpenseDTO } from "@/types/sales";

interface ExpenseTableProps {
  expenses: ExpenseDTO[];
  canDelete: boolean;
  onEdit: (expense: ExpenseDTO) => void;
  onDelete: (expense: ExpenseDTO) => void;
}

export function ExpenseTable({ expenses, canDelete, onEdit, onDelete }: ExpenseTableProps) {
  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={<Wallet className="h-5 w-5" strokeWidth={1.5} />}
        title="No expenses recorded"
        description="Log pharmacy rent, utilities, salaries, and operational costs here."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead className="text-right">Amount</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Recorded By</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((exp) => (
          <TableRow key={exp.id}>
            <TableCell>
              <p className="font-medium text-foreground">{exp.title}</p>
              {exp.note && <p className="text-xs text-muted-foreground">{exp.note}</p>}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">{exp.category}</TableCell>
            <TableCell className="text-right font-medium text-destructive tabular-nums">
              {formatCurrency(exp.amount)}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground tabular-nums">
              {new Date(exp.expenseDate).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-muted-foreground">{exp.recordedByName}</TableCell>
            <TableCell className="text-right">
              <div className="inline-flex items-center gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(exp)} aria-label="Edit" title="Edit Expense">
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
                {canDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(exp)}
                    aria-label="Delete"
                    title="Delete Expense"
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
