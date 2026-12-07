import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  _count: { medicines: number };
}

interface CategoryShowcaseProps {
  categories: CategoryItem[];
}

export function CategoryShowcase({ categories }: CategoryShowcaseProps) {
  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
      <div className="flex items-end justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Shop by Category
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Essential therapeutic categories stocked with active batches.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          All Categories <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group flex items-center justify-between rounded-lg border border-border bg-card px-4 py-4 transition-colors hover:border-primary"
          >
            <span className="font-medium text-foreground group-hover:text-primary">
              {cat.name}
            </span>
            <span className="font-mono text-xs text-muted-foreground tabular-nums">
              {cat._count.medicines}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
