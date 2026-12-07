import * as React from "react";
import { PolicySections } from "@/components/store/policy-sections";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { RETURN_POLICY_SECTIONS } from "@/data/storefront/policies";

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
