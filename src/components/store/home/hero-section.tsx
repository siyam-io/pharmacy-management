import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HomeSearchBar } from "@/components/store/home-search-bar";

interface HeroSectionProps {
  pharmacyName: string;
  tagline: string | null;
}

export function HeroSection({ pharmacyName, tagline }: HeroSectionProps) {
  return (
    <section className="border-b border-border bg-card px-4 py-16 text-center sm:px-6 sm:py-24">
      <div className="mx-auto max-w-3xl space-y-6">
        <p className="text-xs font-medium uppercase tracking-widest text-primary">
          Licensed Pharmacy & Clinical Fulfillment
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {pharmacyName}
        </h1>
        <p className="mx-auto max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {tagline ??
            "Genuine medicines dispensed with FEFO batch verification and delivered directly to your doorstep."}
        </p>

        <HomeSearchBar />

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link href="/shop">
            <Button size="lg">
              Shop Medicines <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </Link>
          <Link href="/services">
            <Button variant="outline" size="lg">
              Our Services
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
