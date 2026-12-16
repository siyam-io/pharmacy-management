import * as React from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildMedicineListSchema } from "@/lib/structured-data";
import {
  getPublicCategories,
  getPublicMedicines,
  getPublicSettings,
  type ShopSortOption,
} from "@/services/storefront.service";
import { JsonLd } from "@/components/shared/JsonLd";
import { PageHeader } from "@/components/ui/page-header";
import { ShopCatalog } from "@/components/store/shop-catalog";

export async function generateMetadata({ searchParams }: ShopPageProps): Promise<Metadata> {
  const [params, settings] = await Promise.all([searchParams, getPublicSettings()]);
  const title = params.category
    ? `${params.category.replace(/-/g, " ")} Medicines`
    : "Medicine Catalog";
  return buildMetadata({
    title,
    description: `Browse genuine medicines, filter by price or category, and order with FEFO batch verification at ${settings.pharmacyName}.`,
    path: params.category ? `/shop?category=${params.category}` : "/shop",
    siteName: settings.pharmacyName,
  });
}

interface ShopPageProps {
  searchParams: Promise<{
    search?: string;
    category?: string;
    minPrice?: string;
    maxPrice?: string;
    unitType?: string;
    inStock?: string;
    sort?: string;
    page?: string;
  }>;
}

const VALID_SORTS = new Set<ShopSortOption>(["newest", "price_asc", "price_desc", "name_asc"]);

async function ShopContent({ searchParams }: ShopPageProps) {
  await connection();
  const params = await searchParams;
  const search = params.search ?? "";
  const category = params.category ?? "";
  const minPrice = params.minPrice ?? "";
  const maxPrice = params.maxPrice ?? "";
  const unitType = params.unitType === "PIECE" || params.unitType === "STRIP" ? params.unitType : "";
  const inStock = params.inStock === "true" || params.inStock === "1";
  const sort = VALID_SORTS.has(params.sort as ShopSortOption) ? (params.sort as ShopSortOption) : "newest";
  const page = Math.max(1, Number(params.page ?? 1) || 1);

  const [medData, categories] = await Promise.all([
    getPublicMedicines({
      search: search || undefined,
      categorySlug: category || undefined,
      minPrice: minPrice !== "" ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== "" ? Number(maxPrice) : undefined,
      unitType: unitType || undefined,
      inStock,
      sort,
      page,
      limit: 12,
    }),
    getPublicCategories(),
  ]);

  return (
    <>
      <JsonLd
        data={[
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
          ]),
          buildMedicineListSchema(medData.items, "Medicine Catalog"),
        ]}
      />
      <ShopCatalog
        initialItems={medData.items}
        initialTotal={medData.total}
        initialTotalPages={medData.totalPages}
        initialFilters={{ search, category, minPrice, maxPrice, unitType, inStock, sort, page }}
        categories={categories}
      />
    </>
  );
}

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3 py-6 sm:space-y-6 sm:px-6 sm:py-10">
      <PageHeader title="Medicine Catalog" subtitle="Browse genuine medicines with live batch availability." />
      <React.Suspense fallback={<div className="h-96 animate-pulse rounded-xl border border-border bg-card" />}>
        <ShopContent searchParams={searchParams} />
      </React.Suspense>
    </div>
  );
}
