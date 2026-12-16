import * as React from "react";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { PolicySections } from "@/components/store/policy-sections";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { buildDeliveryPolicySections } from "@/data/storefront/policies";
import { getPublicSettings } from "@/services/storefront.service";

export const metadata = buildMetadata({
  title: "Delivery Policy",
  description: "Same-day Dhaka Metro and nationwide courier delivery timelines and COD charges.",
  path: "/delivery-policy",
});

async function DeliveryPolicyContent() {
  await connection();
  const settings = await getPublicSettings();
  return <PolicySections sections={buildDeliveryPolicySections(settings)} />;
}

export default function DeliveryPolicyPage() {
  return (
    <StaticPageLayout
      badge="Shipping & Cold-Chain"
      title="Delivery Policy"
      subtitle="Delivery coverage zones, estimated timelines, COD charges, and temperature-sensitive handling."
    >
      <React.Suspense fallback={<div className="h-48 animate-pulse rounded-lg border border-border bg-card" />}>
        <DeliveryPolicyContent />
      </React.Suspense>
    </StaticPageLayout>
  );
}
