"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import type { ShopCartItem } from "@/store/shop-cart.store";

interface CheckoutSummaryProps {
  items: ShopCartItem[];
  currency: string;
  taxRate: number;
  paymentMethod: "COD" | "SSLCOMMERZ";
  subtotal: number;
  tax: number;
  deliveryCharge: number;
  total: number;
  isSubmitting: boolean;
}

export function CheckoutSummary({
  items,
  currency,
  taxRate,
  paymentMethod,
  subtotal,
  tax,
  deliveryCharge,
  total,
  isSubmitting,
}: CheckoutSummaryProps) {
  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle>Order Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 tabular-nums">
        <div className="space-y-2 text-sm">
          {items.map((item) => (
            <div key={`${item.medicineId}-${item.unitMode}`} className="flex justify-between">
              <span className="text-muted-foreground">
                {item.name} ({item.unitMode === "STRIP" ? "Strip" : "Pc"}) × {item.quantity}
              </span>
              <span className="font-medium">
                {formatCurrency(item.unitPrice * item.quantity, currency)}
              </span>
            </div>
          ))}
        </div>
        <div className="space-y-1.5 border-t border-border pt-3 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatCurrency(subtotal, currency)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Tax ({taxRate}%)</span>
            <span>{formatCurrency(tax, currency)}</span>
          </div>
          {paymentMethod === "COD" && (
            <div className="flex justify-between text-muted-foreground">
              <span>COD Delivery Charge</span>
              <span>{formatCurrency(deliveryCharge, currency)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
            <span>Grand Total</span>
            <span className="text-foreground">{formatCurrency(total, currency)}</span>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
          {paymentMethod === "SSLCOMMERZ" ? "Pay with SSLCommerz" : "Place Order (COD)"}
        </Button>
      </CardContent>
    </Card>
  );
}
