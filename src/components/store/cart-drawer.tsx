"use client";

import * as React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { useShopCartStore } from "@/store/shop-cart.store";

export function CartDrawer() {
  const { items, isOpen, setOpen, setUnitMode, updateQuantity, removeItem } = useShopCartStore();

  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  if (!isOpen) return null;

  const subtotal = Number(
    items.reduce((sum, i) => sum + (Number(i.unitPrice) || 0) * (Number(i.quantity) || 0), 0).toFixed(2)
  );

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping cart">
      <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setOpen(false)} aria-hidden="true" />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <ShoppingBag className="h-4 w-4 text-primary" strokeWidth={1.5} />
            Your Cart ({items.length})
          </h2>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close cart" className="rounded-md p-1.5 text-muted-foreground hover:bg-muted cursor-pointer">
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              Your cart is empty. Browse our medicine catalog to add items.
            </p>
          ) : (
            items.map((item) => {
              const pps = Math.max(1, Number(item.piecesPerStrip) || 1);
              const safePrice = Number(item.unitPrice) || 0;
              const safeQty = Math.max(1, Number(item.quantity) || 1);
              const key = `${item.medicineId}:${item.unitMode ?? "PIECE"}`;
              const canSplit = item.unitType === "STRIP" && pps > 1;
              const otherPcs = items
                .filter((x) => x.medicineId === item.medicineId && x.unitMode !== item.unitMode)
                .reduce((s, x) => s + (Number(x.quantity) || 0) * (x.unitMode === "STRIP" ? pps : 1), 0);
              const perUnitPcs = item.unitMode === "STRIP" ? pps : 1;
              const maxUnits = Math.max(1, Math.floor(Math.max(0, (Number(item.availableStock) || 0) - otherPcs) / perUnitPcs));
              const unitLabel = item.unitMode === "STRIP" ? `Strip (${pps} pcs)` : "Piece";
              return (
                <div key={key} className="space-y-2 rounded-md border border-border p-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <Link href={`/shop/${item.slug}`} onClick={() => setOpen(false)} className="block truncate font-medium text-foreground hover:text-primary">
                        {item.name}
                      </Link>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {formatCurrency(safePrice)} / {unitLabel} · {formatCurrency(safePrice * safeQty)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" onClick={() => updateQuantity(item.medicineId, item.unitMode, item.quantity - 1)}>
                        <Minus className="h-3 w-3" strokeWidth={1.5} />
                      </Button>
                      <input
                        type="number"
                        min={1}
                        max={maxUnits}
                        value={item.quantity}
                        aria-label={`Cart quantity for ${item.name} (${item.unitMode})`}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          if (val > maxUnits) toast.error(`Only ${maxUnits} ${item.unitMode.toLowerCase()}(s) available`);
                          updateQuantity(item.medicineId, item.unitMode, Math.min(val, maxUnits));
                        }}
                        className="h-7 w-11 rounded border border-input bg-card px-1 text-center text-xs font-medium tabular-nums"
                      />
                      <Button variant="outline" size="sm" disabled={item.quantity >= maxUnits} onClick={() => updateQuantity(item.medicineId, item.unitMode, item.quantity + 1)}>
                        <Plus className="h-3 w-3" strokeWidth={1.5} />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => removeItem(item.medicineId, item.unitMode)} className="text-destructive">
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </Button>
                    </div>
                  </div>
                  {canSplit && (
                    <div className="grid grid-cols-2 gap-1 rounded border border-border p-0.5 text-[11px]">
                      <button type="button" onClick={() => setUnitMode(item.medicineId, item.unitMode, "PIECE")} className={`rounded py-0.5 font-medium cursor-pointer ${item.unitMode === "PIECE" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Piece</button>
                      <button type="button" onClick={() => setUnitMode(item.medicineId, item.unitMode, "STRIP")} className={`rounded py-0.5 font-medium cursor-pointer ${item.unitMode === "STRIP" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>Strip ({item.piecesPerStrip} pcs)</button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border p-5 space-y-3 tabular-nums">
            <div className="flex justify-between text-sm font-semibold">
              <span>Subtotal</span>
              <span className="text-foreground">{formatCurrency(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={() => setOpen(false)} className="block">
              <Button className="w-full" size="lg">Proceed to Checkout</Button>
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
