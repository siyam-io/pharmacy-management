"use client";

import * as React from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { usePosCartStore } from "@/store/pos-cart.store";

interface PosCartPanelProps {
  taxRate: number;
  isSubmitting: boolean;
  onCheckout: () => void;
}

export function PosCartPanel({ taxRate, isSubmitting, onCheckout }: PosCartPanelProps) {
  const {
    items,
    discount,
    customerName,
    customerPhone,
    updateQuantity,
    removeItem,
    setDiscount,
    setCustomer,
    clearCart,
    getSubtotal,
  } = usePosCartStore();

  const subtotal = getSubtotal();
  const safeDiscount = Math.min(discount, subtotal);
  const taxable = Math.max(0, subtotal - safeDiscount);
  const tax = Number(((taxable * taxRate) / 100).toFixed(2));
  const total = Number((taxable + tax).toFixed(2));

  return (
    <Card className="sticky top-20">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="h-4 w-4 text-primary" />
          POS Cart ({items.length})
        </CardTitle>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart}>Clear</Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Select medicines from the left grid to start a sale.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.medicineId} className="flex items-center justify-between gap-2 rounded-lg border border-border p-2.5 text-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-foreground">{item.name}</p>
                  <p className="text-xs text-muted-foreground">{formatCurrency(item.unitPrice)} × {item.quantity}</p>
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="outline" size="sm" onClick={() => updateQuantity(item.medicineId, item.quantity - 1)}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-7 text-center font-medium">{item.quantity}</span>
                  <Button variant="outline" size="sm" disabled={item.quantity >= item.availableStock} onClick={() => updateQuantity(item.medicineId, item.quantity + 1)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => removeItem(item.medicineId)} className="text-destructive">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Input label="Customer Name" placeholder="Walk-in Customer" value={customerName} onChange={(e) => setCustomer({ customerName: e.target.value })} />
          <Input label="Phone" placeholder="+8801..." value={customerPhone} onChange={(e) => setCustomer({ customerPhone: e.target.value })} />
        </div>

        <Input label="Discount (BDT)" type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} />

        <div className="space-y-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Discount</span><span>-{formatCurrency(safeDiscount)}</span></div>
          <div className="flex justify-between text-muted-foreground"><span>Tax ({taxRate}%)</span><span>{formatCurrency(tax)}</span></div>
          <div className="flex justify-between border-t border-border pt-2 text-base font-bold text-foreground">
            <span>Grand Total</span>
            <span className="text-primary">{formatCurrency(total)}</span>
          </div>
        </div>

        <Button className="w-full" size="lg" disabled={items.length === 0} isLoading={isSubmitting} onClick={onCheckout}>
          Complete Cash Sale
        </Button>
      </CardContent>
    </Card>
  );
}
