import { NextResponse } from "next/server";
import { getPublicCategories } from "@/services/storefront.service";

export async function GET() {
  const categories = await getPublicCategories();
  return NextResponse.json({ categories });
}
