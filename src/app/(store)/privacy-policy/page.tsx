import * as React from "react";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { PolicySections } from "@/components/store/policy-sections";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { buildPrivacyPolicySections } from "@/data/storefront/policies";
import { getPublicSettings } from "@/services/storefront.service";

export const metadata = buildMetadata({
  title: "Privacy Policy",
  description: "How we protect your personal, prescription, and order information.",
  path: "/privacy-policy",
});

async function PrivacyPolicyContent() {
  await connection();
  const settings = await getPublicSettings();
  return <PolicySections sections={buildPrivacyPolicySections(settings)} />;
}

export default function PrivacyPolicyPage() {
  return (
    <StaticPageLayout
      badge="Data Protection"
      title="Privacy Policy"
      subtitle="How we protect your personal information, order records, and SSLCommerz payment security."
    >
      <React.Suspense fallback={<div className="h-48 animate-pulse rounded-lg border border-border bg-card" />}>
        <PrivacyPolicyContent />
      </React.Suspense>
    </StaticPageLayout>
  );
}
