import * as React from "react";

const TRUST_ITEMS = [
  {
    index: "01",
    title: "Authentic Medicines",
    desc: "Sourced directly from licensed manufacturers",
  },
  {
    index: "02",
    title: "FEFO Batch Control",
    desc: "Earliest-expiry verified on every order",
  },
  {
    index: "03",
    title: "Express Delivery",
    desc: "Same-day Dhaka Metro & nationwide courier",
  },
  {
    index: "04",
    title: "SSLCommerz & COD",
    desc: "Encrypted online payment or cash on delivery",
  },
];

export function TrustBar() {
  return (
    <section className="mx-auto hidden max-w-7xl px-4 sm:px-6 md:block">
      <div className="grid divide-y divide-border rounded-lg border border-border bg-card sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4">
        {TRUST_ITEMS.map((item) => (
          <div key={item.index} className="space-y-1 p-5">
            <p className="font-mono text-xs text-muted-foreground tabular-nums">
              {item.index}
            </p>
            <h2 className="text-sm font-semibold tracking-tight text-foreground">
              {item.title}
            </h2>
            <p className="text-xs text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
