"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Zap } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useShopCartStore } from "@/store/shop-cart.store";
import type { MedicineDTO } from "@/types/inventory";

interface MedicineDetailActionsProps {
  medicine: MedicineDTO;
}

export function MedicineDetailActions({ medicine }: MedicineDetailActionsProps) {
  const router = useRouter();
  const { addItem, setOpen } = useShopCartStore();
  const [qty, setQty] = React.useState(1);
  const outOfStock = medicine.availableStock <= 0;

  const handleAdd = () => {
    addItem(medicine, qty);
    toast.success(`${medicine.name} added to cart`);
  };

  const handleBuyNow = () => {
    addItem(medicine, qty);
    setOpen(false);
    router.push("/checkout");
  };

  return (
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <input
        type="number"
        min={1}
        max={Math.max(1, medicine.availableStock)}
        disabled={outOfStock}
        value={qty}
        onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
        aria-label="Quantity"
        className="h-10 w-20 rounded-lg border border-input bg-card px-3 text-center text-sm"
      />
      <Button disabled={outOfStock} onClick={handleAdd}>
        <ShoppingCart className="h-4 w-4" />
        Add to Cart
      </Button>
      <Button variant="secondary" disabled={outOfStock} onClick={handleBuyNow}>
        <Zap className="h-4 w-4" />
        Buy Now
      </Button>
    </div>
  );
}
