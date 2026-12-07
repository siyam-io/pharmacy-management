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
          <Image src={medicine.imageUrl} alt={medicine.name} width={320} height={240} unoptimized className="aspect-[4/3] w-full object-cover" />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center px-4 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">{medicine.sku}</span>
            <span className="mt-1 text-xs text-muted-foreground/80">{medicine.manufacturer}</span>
          </div>
        )}
      </Link>
      <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{medicine.categoryName}</span>
            <Badge variant={medicine.availableStock <= 0 ? "danger" : "success"}>
              {medicine.availableStock <= 0 ? "Out of Stock" : `${medicine.availableStock} pcs`}
            </Badge>
          </div>
          <Link href={`/shop/${medicine.slug}`} className="block font-medium tracking-tight text-foreground hover:text-primary">
            {medicine.name}
          </Link>
          <p className="text-xs text-muted-foreground">{medicine.genericName}</p>
        </div>

        <div className="space-y-2.5 border-t border-border pt-3">
          {canSplit && (
            <div className="grid grid-cols-2 gap-1 rounded-md border border-border p-0.5 text-[11px]">
              <button type="button" onClick={() => setUnitMode("PIECE")} className={`rounded py-1 font-medium cursor-pointer ${unitMode === "PIECE" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                Piece
              </button>
              <button type="button" onClick={() => setUnitMode("STRIP")} className={`rounded py-1 font-medium cursor-pointer ${unitMode === "STRIP" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                Strip ({medicine.piecesPerStrip} pcs)
              </button>
            </div>
          )}
          <div className="flex items-baseline justify-between tabular-nums">
            <span className="text-base font-semibold text-foreground">{formatCurrency(displayPrice)}</span>
            <span className="text-xs text-muted-foreground">per {unitMode.toLowerCase()}</span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={Math.max(1, maxUnits)}
              disabled={outOfStock}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              aria-label="Quantity"
              className="h-8 w-14 rounded-md border border-input bg-card px-2 text-center text-xs tabular-nums"
            />
            <Button className="flex-1" size="sm" disabled={outOfStock} onClick={handleAdd}>
              Add to Cart
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
