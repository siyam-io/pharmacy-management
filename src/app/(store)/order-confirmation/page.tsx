import * as React from "react";
import { connection } from "next/server";
import { getPublicSettings } from "@/services/storefront.service";
import { OrderConfirmationView } from "@/components/store/order-confirmation-view";

interface OrderConfirmationPageProps {
  searchParams: Promise<{ status?: string; invoice?: string }>;
}

async function OrderConfirmationContent({
  searchParams,
}: OrderConfirmationPageProps) {
  await connection();
  const [params, settings] = await Promise.all([
    searchParams,
    getPublicSettings(),
  ]);
  return (
    <OrderConfirmationView
      status={params.status ?? "success"}
      invoice={params.invoice}
      pharmacyName={settings.pharmacyName}
    />
  );
}

export default function OrderConfirmationPage({
  searchParams,
}: OrderConfirmationPageProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <React.Suspense
        fallback={
          <div className="mx-auto h-64 max-w-lg animate-pulse rounded-lg border border-border bg-card" />
        }
      >
        <OrderConfirmationContent searchParams={searchParams} />
      </React.Suspense>
    </div>
  );
}
