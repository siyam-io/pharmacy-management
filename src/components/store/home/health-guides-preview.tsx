import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HEALTH_ARTICLES } from "@/data/storefront/articles";

export function HealthGuidesPreview() {
  const preview = HEALTH_ARTICLES.slice(0, 3);

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6">
      <div className="flex items-end justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            Health & Wellness Guides
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pharmacist-reviewed articles on safe medication use.
          </p>
        </div>
        <Link
          href="/health-blog"
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
        >
          All Guides <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {preview.map((article) => (
          <Card key={article.id} className="flex flex-col justify-between">
            <CardHeader className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                <span>{article.category}</span>
                <span>{article.readTime}</span>
              </div>
              <CardTitle className="text-base">{article.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{article.excerpt}</p>
              <Link
                href="/health-blog"
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                Read Guide <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
