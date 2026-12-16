import * as React from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StaticPageLayout } from "@/components/store/static-page-layout";
import { PHARMACY_SERVICES } from "@/data/storefront/services";

export const metadata = buildMetadata({
  title: "Clinical & Pharmacy Services",
  description: "Explore prescription verification, FEFO batch fulfillment, chronic care refills, and express medicine delivery.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <StaticPageLayout
      badge="Clinical & Delivery Care"
      title="Our Pharmacy Services"
      subtitle="Comprehensive healthcare fulfillment backed by FEFO batch verification and licensed pharmacists."
    >
      <div className="space-y-8">
        <div className="grid gap-6 md:grid-cols-2">
          {PHARMACY_SERVICES.map((service) => (
            <Card key={service.id}>
              <CardHeader className="space-y-2">
                <Badge variant="info" className="w-fit">{service.badge}</Badge>
                <CardTitle className="text-lg">{service.title}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">{service.description}</p>
                <ul className="space-y-1.5 text-sm">
                  {service.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-foreground">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-6">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Ready to order or need guidance?</h2>
            <p className="text-sm text-muted-foreground">Browse our live medicine catalog or message our pharmacist team.</p>
          </div>
          <div className="flex gap-3">
            <Link href="/shop"><Button>Shop Medicines</Button></Link>
            <Link href="/contact"><Button variant="outline">Contact Us</Button></Link>
          </div>
        </div>
      </div>
    </StaticPageLayout>
  );
}
