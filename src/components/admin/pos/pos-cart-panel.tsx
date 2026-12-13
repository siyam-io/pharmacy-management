"use client";

import * as React from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Currency } from "@/components/ui/currency";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { usePosCartStore } from "@/store/pos-cart.store";

interface PosCartPanelProps {
  taxRate: number;
  isSubmitting: boolean;
  editingInvoiceNo?: string;
  onCheckout: () => void;
}

export function PosCartPanel({ taxRate, isSubmitting, editingInvoiceNo, onCheckout }: PosCartPanelProps) {
  const { items, discount, customerName, customerPhone, setUnitMode, updateQuantity, removeItem, setDiscount, setCustomer, clearCart } =
    usePosCartStore();
  const [cashPaid, setCashPaid] = React.useState("");

  const subtotal = Number(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2));
  const safeDiscount = Math.min(discount, subtotal);
  const taxable = Math.max(0, subtotal - safeDiscount);
  const tax = Number(((taxable * taxRate) / 100).toFixed(2));
  const total = Number((taxable + tax).toFixed(2));
  const paidAmount = Number(cashPaid) || 0;
  const changeDue = Number((paidAmount - total).toFixed(2));

  return (
    <Card className="lg:sticky lg:top-20 lg:flex lg:h-[calc(100vh-6rem)] lg:flex-col">
      <CardHeader className="flex shrink-0 flex-row items-center justify-between pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShoppingCart className="h-4 w-4 text-primary" strokeWidth={1.5} />
          POS Cart ({items.length})
        </CardTitle>
        {items.length > 0 && <Button variant="ghost" size="sm" onClick={clearCart}>Clear</Button>}
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
          {items.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Select medicines from the grid to start a sale.</p>
          ) : (
            items.map((item) => {
              const otherPcs = items
                .filter((x) => x.medicineId === item.medicineId && x.unitMode !== item.unitMode)
                .reduce((s, x) => s + x.quantity * (x.unitMode === "STRIP" ? x.piecesPerStrip : 1), 0);
              const perUnitPcs = item.unitMode === "STRIP" ? item.piecesPerStrip : 1;
              const maxUnits = Math.max(1, Math.floor(Math.max(0, item.availableStock - otherPcs) / perUnitPcs));
              const canSplit = item.unitType === "STRIP" && item.piecesPerStrip > 1;
              return (
                <div key={`${item.medicineId}-${item.unitMode}`} className="space-y-2 rounded-md border border-border p-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-foreground">{item.name}</p>
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {formatCurrency(item.unitPrice)} × {item.quantity} ({item.unitMode}) · {formatCurrency(item.unitPrice * item.quantity)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button variant="outline" size="sm" onClick={() => updateQuantity(item.medicineId, item.unitMode, item.quantity - 1)}><Minus className="h-3 w-3" strokeWidth={1.5} /></Button>
                      <input
                        type="number"
                        min={1}
                        max={maxUnits}
                        value={item.quantity}
                        aria-label={`Quantity for ${item.name} (${item.unitMode})`}
                        onChange={(e) => {
                          const val = Math.max(1, Number(e.target.value) || 1);
                          if (val > maxUnits) toast.error(`Only ${maxUnits} ${item.unitMode.toLowerCase()}(s) available in stock`);
                          updateQuantity(item.medicineId, item.unitMode, Math.min(val, maxUnits));
                        }}
                        className="h-7 w-12 rounded border border-input bg-card px-1 text-center text-xs font-medium tabular-nums"
                      />
                      <Button variant="outline" size="sm" disabled={item.quantity >= maxUnits} onClick={() => updateQuantity(item.medicineId, item.unitMode, item.quantity + 1)}><Plus className="h-3 w-3" strokeWidth={1.5} /></Button>
                      <Button variant="ghost" size="sm" onClick={() => removeItem(item.medicineId, item.unitMode)} className="text-destructive"><Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} /></Button>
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

        <div className="mt-auto shrink-0 space-y-3 border-t border-border pt-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Input label="Customer Name" placeholder="Walk-in Customer" value={customerName} onChange={(e) => setCustomer({ customerName: e.target.value })} />
            <Input label="Phone" placeholder="+8801..." value={customerPhone} onChange={(e) => setCustomer({ customerPhone: e.target.value })} />
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Input label="Discount (BDT)" type="number" min={0} step="0.01" value={discount} onChange={(e) => setDiscount(Number(e.target.value) || 0)} />
            <Input label="Cash Received (BDT)" type="number" min={0} step="0.01" placeholder="0.00" value={cashPaid} onChange={(e) => setCashPaid(e.target.value)} />
          </div>

          <div className="space-y-1.5 border-t border-border pt-2.5 text-sm tabular-nums">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><Currency amount={subtotal} /></div>
            <div className="flex justify-between text-muted-foreground"><span>Discount</span><span>-<Currency amount={safeDiscount} /></span></div>
            <div className="flex justify-between text-muted-foreground"><span>Tax ({taxRate}%)</span><Currency amount={tax} /></div>
            <div className="flex justify-between border-t border-border pt-2 text-base font-semibold text-foreground">
              <span>Grand Total</span><Currency amount={total} className="text-primary" />
            </div>
            {cashPaid !== "" && total > 0 && (
              <div className="flex justify-between text-xs font-medium">
                <span className="text-muted-foreground">{changeDue >= 0 ? "Change to Return" : "Remaining Due"}</span>
                <Currency amount={Math.abs(changeDue)} className={changeDue >= 0 ? "text-primary" : "text-destructive"} />
              </div>
            )}
          </div>

          <Button className="w-full" size="lg" disabled={items.length === 0} isLoading={isSubmitting} onClick={onCheckout}>
            {editingInvoiceNo ? `Update Order (${editingInvoiceNo})` : "Complete Cash Sale"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
