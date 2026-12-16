"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import type { UnitType } from "@prisma/client";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import { useShopCartStore } from "@/store/shop-cart.store";
import type { MedicineDTO } from "@/types/inventory";

interface MedicineCardProps {
  medicine: MedicineDTO;
}

export function MedicineCard({ medicine }: MedicineCardProps) {
  const addItem = useShopCartStore((s) => s.addItem);
  const pps = Math.max(1, Number(medicine.piecesPerStrip) || 1);
  const canSplit = medicine.unitType === "STRIP" && pps > 1;
  const [unitMode, setUnitMode] = React.useState<UnitType>(canSplit ? "STRIP" : "PIECE");
  const [qty, setQty] = React.useState(1);

  const perUnitPcs = unitMode === "STRIP" ? pps : 1;
  const maxUnits = Math.floor(medicine.availableStock / perUnitPcs);
  const outOfStock = maxUnits <= 0;
  const displayPrice =
    unitMode === "STRIP"
      ? medicine.sellingPrice
      : Number((medicine.sellingPrice / pps).toFixed(2));

  const handleAdd = () => {
    addItem(medicine, qty, unitMode);
    toast.success(`${medicine.name} (${unitMode === "STRIP" ? "Strip" : "Piece"}) added`);
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-colors hover:border-foreground/25">
      <Link href={`/shop/${medicine.slug}`} className="block border-b border-border bg-muted/40">
        {medicine.imageUrl ? (
          <Image
            src={medicine.imageUrl}
            alt={`${medicine.name} (${medicine.genericName})`}
            width={320}
            height={240}
            loading="lazy"
            sizes="(max-width: 768px) 50vw, 25vw"
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center px-4 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{medicine.sku}</span>
            <span className="mt-1 text-xs text-muted-foreground/80">{medicine.manufacturer}</span>
          </div>
        )}
      </Link>
      <CardContent className="flex flex-1 flex-col justify-between gap-2.5 p-3 sm:gap-3 sm:p-5 sm:pt-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-1">
            <span className="truncate text-[10px] font-medium uppercase tracking-wider text-muted-foreground sm:text-[11px]">{medicine.categoryName}</span>
            <Badge variant={medicine.availableStock <= 0 ? "danger" : "success"} className="text-[10px] sm:text-xs">
              {medicine.availableStock <= 0 ? "Out of Stock" : `${medicine.availableStock} pcs`}
            </Badge>
          </div>
          <Link href={`/shop/${medicine.slug}`} className="block truncate text-sm font-medium tracking-tight text-foreground hover:text-primary sm:text-base">
            {medicine.name}
          </Link>
          <p className="truncate text-[11px] text-muted-foreground sm:text-xs">{medicine.genericName}</p>
        </div>

        <div className="space-y-2 border-t border-border pt-2.5 sm:space-y-2.5 sm:pt-3">
          {canSplit && (
            <div className="grid grid-cols-2 gap-1 rounded-md border border-border p-0.5 text-[10px] sm:text-[11px]">
              <button type="button" onClick={() => setUnitMode("PIECE")} className={`rounded py-1 font-medium cursor-pointer ${unitMode === "PIECE" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                Piece
              </button>
              <button type="button" onClick={() => setUnitMode("STRIP")} className={`truncate rounded px-1 py-1 font-medium cursor-pointer ${unitMode === "STRIP" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                Strip ({medicine.piecesPerStrip})
              </button>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-1 tabular-nums">
            <span className="text-sm font-semibold text-foreground sm:text-base">{formatCurrency(displayPrice)}</span>
            <span className="text-[10px] text-muted-foreground sm:text-xs">/ {unitMode.toLowerCase()}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <input
              type="number"
              min={1}
              max={Math.max(1, maxUnits)}
              disabled={outOfStock}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              aria-label="Quantity"
              className="h-8 w-11 shrink-0 rounded-md border border-input bg-card px-1.5 text-center text-xs tabular-nums sm:w-14 sm:px-2"
            />
            <Button className="flex-1 px-2 text-xs sm:px-3 sm:text-sm" size="sm" disabled={outOfStock} onClick={handleAdd}>
              Add to Cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
