import * as React from "react";
import { connection } from "next/server";
import { getPublicCategories, getPublicMedicines } from "@/services/storefront.service";
import { PageHeader } from "@/components/ui/page-header";
import { ShopCatalog } from "@/components/store/shop-catalog";

interface ShopPageProps {
  searchParams: Promise<{ search?: string; category?: string }>;
}

async function ShopContent({ searchParams }: ShopPageProps) {
  await connection();
  const params = await searchParams;
  const search = params.search ?? "";
  const category = params.category ?? "";

  const [medData, categories] = await Promise.all([
    getPublicMedicines({ search: search || undefined, categorySlug: category || undefined, page: 1, limit: 12 }),
    getPublicCategories(),
  ]);

  return (
    <ShopCatalog
      initialItems={medData.items}
      initialTotalPages={medData.totalPages}
      initialSearch={search}
      initialCategory={category}
      categories={categories}
    />
  );
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-6">
      <PageHeader title="Medicine Catalog" subtitle="Browse genuine medicines with live batch availability." />
      <React.Suspense fallback={<div className="h-96 animate-pulse rounded-xl border border-border bg-card" />}>
        <ShopContent searchParams={searchParams} />
      </React.Suspense>
    </div>
  );
}
