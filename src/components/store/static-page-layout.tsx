import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface StaticPageLayoutProps {
  title: string;
  subtitle: string;
  badge?: string;
  children: React.ReactNode;
}

export function StaticPageLayout({
  title,
  subtitle,
  badge,
  children,
}: StaticPageLayoutProps) {
  return (
    <div className="pb-16">
      <section className="border-b border-border bg-card px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-4xl space-y-2.5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-muted-foreground"
          >
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span className="text-foreground">{title}</span>
          </nav>

          {badge && (
            <p className="text-xs font-medium uppercase tracking-wider text-primary">
              {badge}
            </p>
          )}
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {subtitle}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">{children}</div>
    </div>
  );
}
