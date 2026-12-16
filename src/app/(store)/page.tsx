import * as React from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { buildMedicineListSchema, buildPharmacySchemas } from "@/lib/structured-data";
import {
  getPublicCategories,
  getPublicMedicines,
  getPublicSettings,
} from "@/services/storefront.service";
import { JsonLd } from "@/components/shared/JsonLd";
import { CategoryShowcase } from "@/components/store/home/category-showcase";
import { FeaturedMedicines } from "@/components/store/home/featured-medicines";
import { HealthGuidesPreview } from "@/components/store/home/health-guides-preview";
import { HeroSection } from "@/components/store/home/hero-section";
import { HowItWorks } from "@/components/store/home/how-it-works";
import { TestimonialsSection } from "@/components/store/home/testimonials-section";
import { TrustBar } from "@/components/store/home/trust-bar";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  return buildMetadata({
    title: `${settings.pharmacyName} — Licensed Online Pharmacy`,
    description:
      settings.tagline ??
      "Genuine medicines dispensed with FEFO batch verification and delivered directly to your doorstep.",
    path: "/",
    siteName: settings.pharmacyName,
    image: settings.logoUrl,
    keywords: [settings.pharmacyName, "online pharmacy", "genuine medicines", "FEFO pharmacy", "Dhaka medicine delivery"],
  });
}

async function HomeContent() {
  await connection();
  const [settings, categories, medData] = await Promise.all([
    getPublicSettings(),
    getPublicCategories(),
    getPublicMedicines({ limit: 8 }),
  ]);

  const featured = medData.items.filter((m) => m.availableStock > 0).slice(0, 8);

  return (
    <div className="space-y-10 pb-12 sm:space-y-16 sm:pb-16">
      <JsonLd data={[...buildPharmacySchemas(settings), buildMedicineListSchema(featured, "Featured Medicines")]} />
      <HeroSection pharmacyName={settings.pharmacyName} tagline={settings.tagline} />
      <TrustBar />
      <CategoryShowcase categories={categories} />
      <FeaturedMedicines medicines={featured} />
      <HowItWorks />
      <HealthGuidesPreview />
      <TestimonialsSection />
    </div>
  );
}

export default function HomePage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-7xl p-8 text-sm text-muted-foreground">
          Loading pharmacy storefront...
        </div>
      }
    >
      <HomeContent />
    </React.Suspense>
  );
}
