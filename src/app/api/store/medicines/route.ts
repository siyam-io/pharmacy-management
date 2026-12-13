import { NextResponse } from "next/server";
import { getPublicMedicines, type ShopSortOption } from "@/services/storefront.service";

const VALID_SORTS = new Set<ShopSortOption>(["newest", "price_asc", "price_desc", "name_asc"]);

function parseOptionalPrice(raw: string | null): number | undefined {
  if (!raw || raw.trim() === "") return undefined;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : undefined;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawSort = searchParams.get("sort") as ShopSortOption | null;
  const rawUnit = searchParams.get("unitType");
  const rawStock = searchParams.get("inStock");

  const data = await getPublicMedicines({
    search: searchParams.get("search") ?? undefined,
    categorySlug: searchParams.get("categorySlug") ?? searchParams.get("category") ?? undefined,
    minPrice: parseOptionalPrice(searchParams.get("minPrice")),
    maxPrice: parseOptionalPrice(searchParams.get("maxPrice")),
    unitType: rawUnit === "PIECE" || rawUnit === "STRIP" ? rawUnit : undefined,
    inStock: rawStock === "true" || rawStock === "1",
    sort: rawSort && VALID_SORTS.has(rawSort) ? rawSort : "newest",
    page: Number(searchParams.get("page") ?? 1),
    limit: Number(searchParams.get("limit") ?? 12),
  });

  return NextResponse.json(data);
}
