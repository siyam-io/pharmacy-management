import * as React from "react";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { PolicySections } from "@/components/store/policy-sections";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { buildTermsSections } from "@/data/storefront/policies";
import { getPublicSettings } from "@/services/storefront.service";

export const metadata = buildMetadata({
  title: "Terms & Conditions",
  description: "Terms of service governing online medicine orders, payments, and pharmacy fulfillment.",
  path: "/terms",
});

async function TermsContent() {
  await connection();
  const settings = await getPublicSettings();
  return <PolicySections sections={buildTermsSections(settings)} />;
}

export default function TermsPage() {
  return (
    <StaticPageLayout
      badge="Legal"
      title="Terms & Conditions"
      subtitle="Terms governing storefront orders, medical disclaimers, pricing, and cancellations."
    >
      <React.Suspense fallback={<div className="h-48 animate-pulse rounded-lg border border-border bg-card" />}>
        <TermsContent />
      </React.Suspense>
    </StaticPageLayout>
  );
}
