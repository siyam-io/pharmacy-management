import * as React from "react";
import { buildMetadata } from "@/lib/seo";
import { HealthBlogGrid } from "@/components/store/health-blog-grid";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { HEALTH_ARTICLES } from "@/data/storefront/articles";

export const metadata = buildMetadata({
  title: "Health Guides & Articles",
  description: "Evidence-based guidance on safe medication usage, immunity, and chronic care.",
  path: "/health-blog",
  type: "article",
});

export default function HealthBlogPage() {
  return (
    <StaticPageLayout
      badge="Health & Wellness"
      title="Health Guides & Articles"
      subtitle="Evidence-based guidance on safe medication usage, immunity, and chronic care."
    >
      <HealthBlogGrid articles={HEALTH_ARTICLES} />
    </StaticPageLayout>
  );
}
