"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { UnitType } from "@prisma/client";
import { ShoppingCart, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { useShopCartStore } from "@/store/shop-cart.store";
import type { MedicineDTO } from "@/types/inventory";

interface MedicineDetailActionsProps {
  medicine: MedicineDTO;
}

export function MedicineDetailActions({ medicine }: MedicineDetailActionsProps) {
  const router = useRouter();
  const { addItem, setOpen } = useShopCartStore();
  const pps = Math.max(1, Number(medicine.piecesPerStrip) || 1);
  const canSplit = medicine.unitType === "STRIP" && pps > 1;
  const [unitMode, setUnitMode] = React.useState<UnitType>(canSplit ? "STRIP" : "PIECE");
  const [qty, setQty] = React.useState(1);

  const perUnitPcs = unitMode === "STRIP" ? pps : 1;
  const maxUnits = Math.floor(medicine.availableStock / perUnitPcs);
  const outOfStock = maxUnits <= 0;
  const piecePrice = Number((medicine.sellingPrice / pps).toFixed(2));

  const handleAdd = () => {
    addItem(medicine, qty, unitMode);
    toast.success(`${medicine.name} (${unitMode === "STRIP" ? "Strip" : "Piece"}) added to cart`);
  };

  const handleBuyNow = () => {
    addItem(medicine, qty, unitMode);
    setOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="space-y-4 pt-2">
      {canSplit && (
        <div className="inline-flex gap-2 rounded-md border border-border p-1 text-xs tabular-nums">
          <button
            type="button"
            onClick={() => setUnitMode("PIECE")}
            className={`rounded px-3 py-1.5 font-medium cursor-pointer ${unitMode === "PIECE" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            Single Piece ({formatCurrency(piecePrice)})
          </button>
          <button
            type="button"
            onClick={() => setUnitMode("STRIP")}
            className={`rounded px-3 py-1.5 font-medium cursor-pointer ${unitMode === "STRIP" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
          >
            Full Strip · {medicine.piecesPerStrip} pcs ({formatCurrency(medicine.sellingPrice)})
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <input
          type="number"
          min={1}
          max={Math.max(1, maxUnits)}
          disabled={outOfStock}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
          aria-label="Quantity"
          className="h-9 w-20 rounded-md border border-input bg-card px-3 text-center text-sm tabular-nums"
        />
        <Button disabled={outOfStock} onClick={handleAdd}>
          <ShoppingCart className="h-4 w-4" strokeWidth={1.5} />
          Add to Cart
        </Button>
        <Button variant="secondary" disabled={outOfStock} onClick={handleBuyNow}>
          <Zap className="h-4 w-4" strokeWidth={1.5} />
          Buy Now
        </Button>
      </div>
    </div>
  );
}
