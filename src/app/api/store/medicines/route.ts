import { NextResponse } from "next/server";
import { getPublicMedicines } from "@/services/storefront.service";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const data = await getPublicMedicines({
    search: searchParams.get("search") ?? undefined,
    categorySlug: searchParams.get("categorySlug") ?? undefined,
    page: Number(searchParams.get("page") ?? 1),
    limit: Number(searchParams.get("limit") ?? 12),
  });

  return NextResponse.json(data);
}
