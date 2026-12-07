"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useShopCartStore } from "@/store/shop-cart.store";

interface OrderConfirmationViewProps {
  status: string;
  invoice?: string;
  pharmacyName: string;
}

export function OrderConfirmationView({
  status,
  invoice,
  pharmacyName,
}: OrderConfirmationViewProps) {
  const clearCart = useShopCartStore((s) => s.clearCart);

  React.useEffect(() => {
    if (status === "success") {
      clearCart();
    }
  }, [status, clearCart]);

  const isSuccess = status === "success";
  const isFailed = status === "failed";

  return (
    <Card className="mx-auto max-w-lg text-center">
      <CardContent className="space-y-4 py-10">
        <div className="flex justify-center">
          {isSuccess ? (
            <CheckCircle2 className="h-14 w-14 text-emerald-500" />
          ) : isFailed ? (
            <XCircle className="h-14 w-14 text-destructive" />
          ) : (
            <AlertCircle className="h-14 w-14 text-amber-500" />
          )}
        </div>

        <h1 className="text-2xl font-bold text-foreground">
          {isSuccess
            ? "Order Confirmed!"
            : isFailed
              ? "Payment Failed"
              : "Order Cancelled"}
        </h1>

        <p className="text-sm text-muted-foreground">
          {isSuccess
            ? `Thank you for ordering from ${pharmacyName}. Your medicines are being prepared.`
            : "Your payment was not completed and reserved stock has been released."}
        </p>

        {invoice && (
          <div className="rounded-lg border border-border bg-muted/50 px-4 py-2 text-sm">
            Invoice Reference: <span className="font-mono font-bold text-primary">{invoice}</span>
          </div>
        )}

        <div className="flex justify-center gap-3 pt-2">
          <Link href="/shop"><Button>Continue Shopping</Button></Link>
          <Link href="/"><Button variant="outline">Back to Home</Button></Link>
        </div>
      </CardContent>
    </Card>
  );
}
