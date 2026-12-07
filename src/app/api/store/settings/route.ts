import { NextResponse } from "next/server";
import { getPublicSettings } from "@/services/storefront.service";

export async function GET() {
  const settings = await getPublicSettings();
  return NextResponse.json({
    pharmacyName: settings.pharmacyName,
    currency: settings.currency,
    taxRate: settings.taxRate,
    codChargeInsideDhaka: settings.codChargeInsideDhaka,
    codChargeOutsideDhaka: settings.codChargeOutsideDhaka,
  });
}
