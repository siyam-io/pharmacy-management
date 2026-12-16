import * as React from "react";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { Card, CardContent } from "@/components/ui/card";
import { ContactForm } from "@/components/store/contact-form";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { getPublicSettings } from "@/services/storefront.service";

export const metadata = buildMetadata({
  title: "Contact Us",
  description: "Reach our pharmacy support team for order assistance, prescription guidance, and delivery inquiries.",
  path: "/contact",
});

async function ContactContent() {
  await connection();
  const settings = await getPublicSettings();

  const details = [
    { label: "Pharmacy", value: settings.pharmacyName },
    { label: "Phone", value: settings.phone ?? "Not configured" },
    { label: "Email", value: settings.email ?? "Not configured" },
    { label: "Address", value: settings.address ?? "Not configured" },
    { label: "Operating Hours", value: settings.operatingHours },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-5">
        {details.map((d) => (
          <Card key={d.label}>
            <CardContent className="space-y-1 pt-4 text-sm">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {d.label}
              </p>
              <p className="font-medium text-foreground tabular-nums">{d.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="lg:col-span-7">
        <ContactForm />
      </div>
    </div>
  );
}

export default function ContactPage() {
  return (
    <StaticPageLayout
      badge="Support Desk"
      title="Contact Our Pharmacy"
      subtitle="Questions about an order, medicine availability, or dosage? Reach out to our team."
    >
      <React.Suspense fallback={<div className="h-64 animate-pulse rounded-lg border border-border bg-card" />}>
        <ContactContent />
      </React.Suspense>
    </StaticPageLayout>
  );
}
