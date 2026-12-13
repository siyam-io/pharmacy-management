import * as React from "react";
import { connection } from "next/server";
import {
  getPublicCategories,
  getPublicMedicines,
  getPublicSettings,
} from "@/services/storefront.service";
import { CategoryShowcase } from "@/components/store/home/category-showcase";
import { FeaturedMedicines } from "@/components/store/home/featured-medicines";
import { HealthGuidesPreview } from "@/components/store/home/health-guides-preview";
import { HeroSection } from "@/components/store/home/hero-section";
import { HowItWorks } from "@/components/store/home/how-it-works";
import { TestimonialsSection } from "@/components/store/home/testimonials-section";
import { TrustBar } from "@/components/store/home/trust-bar";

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
