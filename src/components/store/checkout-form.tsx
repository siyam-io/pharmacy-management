"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CheckoutSummary } from "@/components/store/checkout-summary";
import { formatCurrency } from "@/lib/utils";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/checkout";
import { useShopCartStore } from "@/store/shop-cart.store";

interface CheckoutFormProps {
  taxRate: number;
  currency: string;
  codChargeInsideDhaka: number;
  codChargeOutsideDhaka: number;
  defaultUser?: { name: string; email: string; phone: string | null; address: string | null } | null;
}

export function CheckoutForm({
  taxRate,
  currency,
  codChargeInsideDhaka,
  codChargeOutsideDhaka,
  defaultUser,
}: CheckoutFormProps) {
  const router = useRouter();
  const { items, clearCart } = useShopCartStore();
  const { register, control, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema) as Resolver<CheckoutInput>,
    defaultValues: {
      customerName: defaultUser?.name ?? "",
      customerEmail: defaultUser?.email ?? "",
      customerPhone: defaultUser?.phone ?? "",
      shippingAddress: defaultUser?.address ?? "",
      paymentMethod: "COD",
      deliveryZone: "INSIDE_DHAKA",
      items: items.map((i) => ({ medicineId: i.medicineId, quantity: i.quantity })),
    },
  });

  const paymentMethod = useWatch({ control, name: "paymentMethod" });
  const deliveryZone = useWatch({ control, name: "deliveryZone" }) ?? "INSIDE_DHAKA";

  React.useEffect(() => {
    setValue("items", items.map((i) => ({ medicineId: i.medicineId, quantity: i.quantity })));
  }, [items, setValue]);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
  const tax = Number(((subtotal * taxRate) / 100).toFixed(2));
  const deliveryCharge =
    paymentMethod === "COD"
      ? deliveryZone === "INSIDE_DHAKA"
        ? codChargeInsideDhaka
        : codChargeOutsideDhaka
      : 0;
  const total = Number((subtotal + tax + deliveryCharge).toFixed(2));

  if (items.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-muted-foreground">Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block"><Button>Browse Medicines</Button></Link>
      </Card>
    );
  }

  const onSubmit = async (values: CheckoutInput) => {
    const res = await fetch("/api/store/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...values, items: items.map((i) => ({ medicineId: i.medicineId, quantity: i.quantity })) }),
    });
    const data = (await res.json()) as { invoiceNo?: string; gatewayUrl?: string | null; error?: string };
    if (!res.ok || !data.invoiceNo) {
      toast.error(data.error ?? "Checkout failed");
      return;
    }
    if (data.gatewayUrl) {
      window.location.assign(data.gatewayUrl);
      return;
    }
    clearCart();
    router.push(`/order-confirmation?status=success&invoice=${encodeURIComponent(data.invoiceNo)}`);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <Card>
          <CardHeader><CardTitle>Delivery Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Input label="Full Name" error={errors.customerName?.message} {...register("customerName")} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone Number" error={errors.customerPhone?.message} {...register("customerPhone")} />
              <Input label="Email" type="email" error={errors.customerEmail?.message} {...register("customerEmail")} />
            </div>
            <Textarea label="Shipping Address" error={errors.shippingAddress?.message} {...register("shippingAddress")} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Payment Method</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className={`flex cursor-pointer items-center gap-3 rounded-md border p-4 ${paymentMethod === "COD" ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" value="COD" {...register("paymentMethod")} className="accent-primary" />
                <div><p className="text-sm font-medium">Cash on Delivery</p><p className="text-xs text-muted-foreground">Pay when delivered</p></div>
              </label>
              <label className={`flex cursor-pointer items-center gap-3 rounded-md border p-4 ${paymentMethod === "SSLCOMMERZ" ? "border-primary bg-primary/5" : "border-border"}`}>
                <input type="radio" value="SSLCOMMERZ" {...register("paymentMethod")} className="accent-primary" />
                <div><p className="text-sm font-medium">SSLCommerz</p><p className="text-xs text-muted-foreground">Cards, bKash, Nagad</p></div>
              </label>
            </div>
            {paymentMethod === "COD" && (
              <Select
                label="Delivery Area"
                error={errors.deliveryZone?.message}
                options={[
                  { label: `Inside Dhaka (+${formatCurrency(codChargeInsideDhaka, currency)})`, value: "INSIDE_DHAKA" },
                  { label: `Outside Dhaka (+${formatCurrency(codChargeOutsideDhaka, currency)})`, value: "OUTSIDE_DHAKA" },
                ]}
                {...register("deliveryZone")}
              />
            )}
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-5">
        <CheckoutSummary
          items={items}
          currency={currency}
          taxRate={taxRate}
          paymentMethod={paymentMethod}
          subtotal={subtotal}
          tax={tax}
          deliveryCharge={deliveryCharge}
          total={total}
          isSubmitting={isSubmitting}
        />
      </div>
    </form>
  );
}
