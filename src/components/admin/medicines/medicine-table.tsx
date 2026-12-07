"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { PackagePlus, Pencil, Pill, Trash2 } from "lucide-react";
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
  onInstantStock: (medicine: MedicineDTO) => void;
  onDelete: (medicine: MedicineDTO) => void;
}

export function MedicineTable({ medicines, onInstantStock, onDelete }: MedicineTableProps) {
  if (medicines.length === 0) {
    return (
      <EmptyState
        icon={<Pill className="h-5 w-5" strokeWidth={1.5} />}
        title="No medicines found"
        description="Try adjusting your search or filter criteria."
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
          <TableHead className="text-right">Price</TableHead>
          <TableHead className="text-right">Stock</TableHead>
          <TableHead>Nearest Expiry</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {medicines.map((med) => {
          const isOut = med.availableStock === 0;
          const isLow = med.availableStock > 0 && med.availableStock <= med.lowStockThreshold;
          return (
            <TableRow key={med.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {med.imageUrl ? (
                    <Image
                      src={med.imageUrl}
                      alt={med.name}
                      width={36}
                      height={36}
                      unoptimized
                      className="h-9 w-9 rounded-md border border-border object-cover"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-md border border-border font-mono text-[10px] text-muted-foreground">
                      MED
                    </span>
                  )}
                  <div>
                    <p className="font-medium text-foreground">{med.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {med.genericName} · {med.sku}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground">{med.categoryName}</TableCell>
              <TableCell className="text-xs text-muted-foreground">{med.unitType}</TableCell>
              <TableCell className="text-right font-medium tabular-nums">
                {formatCurrency(med.sellingPrice)}
              </TableCell>
              <TableCell className="text-right text-xs tabular-nums">
                <span className={isOut ? "text-destructive font-medium" : isLow ? "text-amber-700 dark:text-amber-400 font-medium" : "text-foreground"}>
                  {med.availableStock} {isOut ? "(Out)" : isLow ? "(Low)" : ""}
                </span>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground tabular-nums">
                {med.nearestExpiry
                  ? new Date(med.nearestExpiry).toLocaleDateString()
                  : "No active batch"}
              </TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onInstantStock(med)} aria-label="+ Stock" title="Instant Stock Increase">
                    <PackagePlus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </Button>
                  <Link href={`/admin/medicines/${med.id}/edit`} aria-label="Edit" title="Edit Medicine">
                    <Button variant="ghost" size="sm" aria-label="Edit">
                      <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(med)}
                    aria-label="Delete"
                    title="Delete Medicine"
                    className="text-destructive hover:text-destructive"
                  >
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
