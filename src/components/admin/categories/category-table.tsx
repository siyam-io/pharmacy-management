"use client";

import * as React from "react";
import { FolderTree, Pencil, Trash2 } from "lucide-react";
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
import type { CategoryDTO } from "@/types/inventory";

interface CategoryTableProps {
  categories: CategoryDTO[];
  onEdit: (category: CategoryDTO) => void;
  onDelete: (category: CategoryDTO) => void;
}

export function CategoryTable({
  categories,
  onEdit,
  onDelete,
}: CategoryTableProps) {
  if (categories.length === 0) {
    return (
      <EmptyState
        icon={<FolderTree className="h-5 w-5" strokeWidth={1.5} />}
        title="No categories yet"
        description="Create medicine categories to organize your pharmacy catalog."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Name</TableHead>
          <TableHead>Slug</TableHead>
          <TableHead>Description</TableHead>
          <TableHead className="text-right">Medicines</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.map((cat) => (
          <TableRow key={cat.id}>
            <TableCell className="font-medium text-foreground">{cat.name}</TableCell>
            <TableCell className="font-mono text-xs text-muted-foreground">
              {cat.slug}
            </TableCell>
            <TableCell className="max-w-xs truncate text-muted-foreground">
              {cat.description ?? "—"}
            </TableCell>
            <TableCell className="text-right font-medium tabular-nums">
              {cat._count.medicines}
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-1">
                <Button variant="ghost" size="sm" onClick={() => onEdit(cat)} aria-label="Edit" title="Edit Category">
                  <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(cat)}
                  aria-label="Delete"
                  title="Delete Category"
                  className="text-destructive hover:text-destructive"
                >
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
