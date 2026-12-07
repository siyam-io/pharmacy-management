"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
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
  const [qty, setQty] = React.useState(1);
  const outOfStock = medicine.availableStock <= 0;

  const handleAdd = () => {
    addItem(medicine, qty);
    toast.success(`${medicine.name} added to cart`);
  };

  return (
    <Card className="flex flex-col overflow-hidden transition-colors hover:border-foreground/25">
      <Link href={`/shop/${medicine.slug}`} className="block border-b border-border bg-muted/40">
        {medicine.imageUrl ? (
          <Image
            src={medicine.imageUrl}
            alt={medicine.name}
            width={320}
            height={240}
            unoptimized
            className="aspect-[4/3] w-full object-cover"
          />
        ) : (
          <div className="flex aspect-[4/3] w-full flex-col items-center justify-center px-4 text-center">
            <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
              {medicine.sku}
            </span>
            <span className="mt-1 text-xs text-muted-foreground/80">
              {medicine.manufacturer}
            </span>
          </div>
        )}
      </Link>
      <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-4">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {medicine.categoryName}
            </span>
            <Badge variant={outOfStock ? "danger" : "success"}>
              {outOfStock ? "Out of Stock" : `${medicine.availableStock} in stock`}
            </Badge>
          </div>
          <Link
            href={`/shop/${medicine.slug}`}
            className="block font-medium tracking-tight text-foreground hover:text-primary"
          >
            {medicine.name}
          </Link>
          <p className="text-xs text-muted-foreground">{medicine.genericName}</p>
        </div>

        <div className="space-y-2.5 border-t border-border pt-3">
          <div className="flex items-baseline justify-between tabular-nums">
            <span className="text-base font-semibold text-foreground">
              {formatCurrency(medicine.sellingPrice)}
            </span>
            <span className="text-xs text-muted-foreground">
              per {medicine.unitType.toLowerCase()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={Math.max(1, medicine.availableStock)}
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
