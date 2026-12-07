import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TESTIMONIALS } from "@/data/storefront/home";

export function TestimonialsSection() {
  return (
    <section className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6">
      <div className="space-y-6">
        <div className="border-b border-border pb-4">
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Patient Feedback
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Verified experiences from customers across Dhaka.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.id}>
              <CardContent className="space-y-4 pt-5">
                <p className="text-sm leading-relaxed text-foreground">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="border-t border-border pt-3 text-xs">
                  <p className="font-medium text-foreground">{t.name}</p>
                  <p className="text-muted-foreground">{t.location}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h3 className="text-lg font-semibold tracking-tight text-foreground">
            Need Prescription Refills or Pharmacist Guidance?
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Browse our live catalog or message our licensed pharmacy team.
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Link href="/shop"><Button>Browse Shop</Button></Link>
          <Link href="/contact"><Button variant="outline">Contact Pharmacist</Button></Link>
        </div>
      </div>
    </section>
  );
}
