import * as React from "react";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { getCurrentUser } from "@/lib/auth";
import { getPublicSettings } from "@/services/storefront.service";
import { PageHeader } from "@/components/ui/page-header";
import { CheckoutForm } from "@/components/store/checkout-form";

export const metadata = buildMetadata({
  title: "Checkout",
  description: "Complete your pharmacy order with Cash on Delivery or SSLCommerz.",
  path: "/checkout",
  noIndex: true,
});

async function CheckoutContent() {
  await connection();
  const [settings, user] = await Promise.all([
    getPublicSettings(),
    getCurrentUser(),
  ]);

  return (
    <CheckoutForm
      taxRate={settings.taxRate}
      currency={settings.currency}
      codChargeInsideDhaka={settings.codChargeInsideDhaka}
      codChargeOutsideDhaka={settings.codChargeOutsideDhaka}
      defaultUser={user}
    />
  );
}

export default function CheckoutPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <PageHeader title="Checkout" subtitle="Complete your order with Cash on Delivery or SSLCommerz." />
      <React.Suspense fallback={<div className="h-96 animate-pulse rounded-lg border border-border bg-card" />}>
        <CheckoutContent />
      </React.Suspense>
    </div>
  );
}
