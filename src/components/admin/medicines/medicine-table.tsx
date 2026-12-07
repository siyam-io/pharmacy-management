"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Pill, Trash2 } from "lucide-react";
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
import type { MedicineDTO } from "@/types/inventory";

interface MedicineTableProps {
  medicines: MedicineDTO[];
  onDelete: (medicine: MedicineDTO) => void;
}

export function MedicineTable({ medicines, onDelete }: MedicineTableProps) {
  if (medicines.length === 0) {
    return (
      <EmptyState
        icon={<Pill className="h-6 w-6" />}
        title="No medicines found"
        description="Try adjusting your search or add a new medicine to the catalog."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Medicine</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>Unit</TableHead>
          <TableHead>Price</TableHead>
          <TableHead>Stock</TableHead>
          <TableHead>Nearest Expiry</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {medicines.map((med) => {
          const isLowStock = med.availableStock <= med.lowStockThreshold;
          return (
            <TableRow key={med.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {med.imageUrl ? (
                    <Image
                      src={med.imageUrl}
                      alt={med.name}
                      width={40}
                      height={40}
                      unoptimized
                      className="h-10 w-10 rounded-lg border border-border object-cover"
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Pill className="h-4 w-4" />
                    </div>
                  )}
                  <div>
                    <p className="font-medium text-foreground">{med.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {med.genericName} • {med.sku}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{med.categoryName}</TableCell>
              <TableCell>
                <Badge variant="default">{med.unitType}</Badge>
              </TableCell>
              <TableCell className="font-medium">
                {formatCurrency(med.sellingPrice)}
              </TableCell>
              <TableCell>
                <Badge variant={isLowStock ? "warning" : "success"}>
                  {med.availableStock} {isLowStock ? "(Low)" : ""}
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {med.nearestExpiry
                  ? new Date(med.nearestExpiry).toLocaleDateString()
                  : "No active batch"}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-2">
                  <Link href={`/admin/medicines/${med.id}/edit`}>
                    <Button variant="ghost" size="sm" aria-label={`Edit ${med.name}`}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(med)}
                    aria-label={`Delete ${med.name}`}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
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
