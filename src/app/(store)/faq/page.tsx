import * as React from "react";
import { buildMetadata } from "@/lib/seo";
import { FaqAccordion } from "@/components/store/faq-accordion";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { FAQ_ITEMS } from "@/data/storefront/faqs";

export const metadata = buildMetadata({
  title: "Frequently Asked Questions",
  description: "Answers to common questions about ordering, delivery timelines, SSLCommerz/COD payments, and medicine authenticity.",
  path: "/faq",
});

export default function FaqPage() {
  return (
    <StaticPageLayout
      badge="Help Center"
      title="Frequently Asked Questions"
      subtitle="Answers to common questions about ordering, delivery timelines, SSLCommerz/COD payments, and medicine authenticity."
    >
      <FaqAccordion items={FAQ_ITEMS} />
    </StaticPageLayout>
  );
}
