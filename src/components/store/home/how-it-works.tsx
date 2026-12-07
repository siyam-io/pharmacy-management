import * as React from "react";
import { HOW_IT_WORKS_STEPS } from "@/data/storefront/home";

export function HowItWorks() {
  return (
    <section className="border-y border-border bg-card py-14">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            How Ordering Works
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Three steps from selection to verified doorstep delivery.
          </p>
        </div>

        <div className="grid divide-y divide-border rounded-lg border border-border md:grid-cols-3 md:divide-y-0 md:divide-x">
          {HOW_IT_WORKS_STEPS.map((item) => (
            <div key={item.step} className="space-y-2 p-6">
              <span className="font-mono text-xs font-semibold text-primary tabular-nums">
                {item.step}
              </span>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
