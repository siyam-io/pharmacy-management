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
    <section className="mx-auto max-w-7xl space-y-4 px-4 sm:space-y-6 sm:px-6">
      <div className="flex items-end justify-between gap-4 border-b border-border pb-3 sm:pb-4">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold tracking-tight text-foreground sm:text-2xl">
            Shop by Category
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground sm:mt-1 sm:text-sm">
            Essential therapeutic categories stocked with active batches.
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium text-primary hover:underline sm:text-sm"
        >
          View All <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.slug}`}
            className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-3 transition-colors hover:border-primary sm:px-4 sm:py-4"
          >
            <span className="truncate text-xs font-medium text-foreground group-hover:text-primary sm:text-sm">
              {cat.name}
            </span>
            <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {cat._count.medicines}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
