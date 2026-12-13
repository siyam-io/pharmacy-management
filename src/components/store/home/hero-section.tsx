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
    <section className="border-b border-border bg-card px-4 py-10 text-center sm:px-6 sm:py-24">
      <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
        <p className="text-[11px] font-medium uppercase tracking-widest text-primary sm:text-xs">
          Licensed Pharmacy &amp; Clinical Fulfillment
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-5xl">
          {pharmacyName}
        </h1>
        <p className="mx-auto max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-lg">
          {tagline ??
            "Genuine medicines dispensed with FEFO batch verification and delivered directly to your doorstep."}
        </p>

        <HomeSearchBar />

        <div className="mx-auto grid max-w-sm grid-cols-2 gap-2.5 pt-1 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-3 sm:pt-2">
          <Link href="/shop" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto">
              Shop Medicines <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Button>
          </Link>
          <Link href="/services" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Our Services
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
