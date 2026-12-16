import * as React from "react";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { getPublicSettings } from "@/services/storefront.service";

export const metadata = buildMetadata({
  title: "About Us",
  description: "Learn about our licensed pharmacy operations, FEFO batch control, and clinical fulfillment standards.",
  path: "/about",
});

async function AboutContent() {
  await connection();
  const settings = await getPublicSettings();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Quality & FEFO Standards</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            Every medicine in {settings.pharmacyName} is procured directly from authorized pharmaceutical manufacturers and tracked at the batch level using First-Expired, First-Out (FEFO) inventory controls.
          </p>
          <p>
            Our licensed pharmacists verify storage conditions, expiry windows, and dosage accuracy for both in-store counter dispensing and online deliveries.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="space-y-1 pt-5 text-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Address</p>
            <p className="text-foreground">{settings.address ?? "Dhaka, Bangladesh"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1 pt-5 text-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Phone</p>
            <p className="text-foreground tabular-nums">{settings.phone ?? "N/A"}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-1 pt-5 text-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Email</p>
            <p className="text-foreground">{settings.email ?? "N/A"}</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function AboutPage() {
  return (
    <StaticPageLayout
      badge="Licensed Healthcare Provider"
      title="About Our Pharmacy"
      subtitle="Committed to authentic medicines, clinical accuracy, and transparent patient care."
    >
      <React.Suspense fallback={<div className="h-48 animate-pulse rounded-lg border border-border bg-card" />}>
        <AboutContent />
      </React.Suspense>
    </StaticPageLayout>
  );
}
