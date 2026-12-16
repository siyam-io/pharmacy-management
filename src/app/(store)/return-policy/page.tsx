import * as React from "react";
import { buildMetadata } from "@/lib/seo";
import { PolicySections } from "@/components/store/policy-sections";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { RETURN_POLICY_SECTIONS } from "@/data/storefront/policies";

export const metadata = buildMetadata({
  title: "Return & Refund Policy",
  description: "Guidelines for damaged, incorrect, or expired medicine returns and refunds.",
  path: "/return-policy",
});

export default function ReturnPolicyPage() {
  return (
    <StaticPageLayout
      badge="Returns & Refunds"
      title="Return & Refund Policy"
      subtitle="Eligibility for returns, non-returnable medical items, and refund processing timelines."
    >
      <PolicySections sections={RETURN_POLICY_SECTIONS} />
    </StaticPageLayout>
  );
}
