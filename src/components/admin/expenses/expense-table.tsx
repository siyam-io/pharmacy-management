"use client";

import * as React from "react";
import { Trash2, Wallet } from "lucide-react";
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
import type { ExpenseDTO } from "@/types/sales";

interface ExpenseTableProps {
  expenses: ExpenseDTO[];
  canDelete: boolean;
  onDelete: (expense: ExpenseDTO) => void;
}

export function ExpenseTable({ expenses, canDelete, onDelete }: ExpenseTableProps) {
  if (expenses.length === 0) {
    return (
      <EmptyState
        icon={<Wallet className="h-6 w-6" />}
        title="No expenses recorded"
        description="Log pharmacy rent, utilities, salaries, and miscellaneous costs here."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Amount</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Recorded By</TableHead>
          {canDelete && <TableHead className="text-right">Action</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {expenses.map((exp) => (
          <TableRow key={exp.id}>
            <TableCell>
              <p className="font-medium text-foreground">{exp.title}</p>
              {exp.note && <p className="text-xs text-muted-foreground">{exp.note}</p>}
            </TableCell>
            <TableCell><Badge variant="default">{exp.category}</Badge></TableCell>
            <TableCell className="font-semibold text-destructive">
              {formatCurrency(exp.amount)}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {new Date(exp.expenseDate).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-muted-foreground">{exp.recordedByName}</TableCell>
            {canDelete && (
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(exp)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
