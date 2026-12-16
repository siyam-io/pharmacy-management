import { getSiteUrl } from "@/lib/seo";
import { getPublicMedicines, getPublicSettings } from "@/services/storefront.service";

export async function GET() {
  const baseUrl = getSiteUrl();
  const [settings, medData] = await Promise.all([
    getPublicSettings(),
    getPublicMedicines({ limit: 48 }),
  ]);

  const lines: string[] = [
    `# ${settings.pharmacyName} — Full Product Catalog`,
    "",
    `Currency: ${settings.currency} | Tax Rate: ${settings.taxRate}% | FEFO Batch Verified`,
    `COD Delivery: Inside Dhaka ${settings.currency} ${settings.codChargeInsideDhaka} | Outside Dhaka ${settings.currency} ${settings.codChargeOutsideDhaka}`,
    "",
    "## Complete Medicine Feed",
    "",
  ];

  for (const med of medData.items) {
    const piecePrice =
      med.unitType === "STRIP" && med.piecesPerStrip > 1
        ? (med.sellingPrice / med.piecesPerStrip).toFixed(2)
        : med.sellingPrice.toFixed(2);
    lines.push(`### ${med.name}`);
    lines.push(`- URL: ${baseUrl}/shop/${med.slug}`);
    lines.push(`- Generic Name: ${med.genericName}`);
    lines.push(`- Manufacturer: ${med.manufacturer}`);
    lines.push(`- Category: ${med.categoryName}`);
    lines.push(`- SKU: ${med.sku}`);
    lines.push(`- Unit Type: ${med.unitType} (${med.piecesPerStrip} pcs/unit)`);
    lines.push(`- Price: ${settings.currency} ${med.sellingPrice.toFixed(2)} per ${med.unitType} (${settings.currency} ${piecePrice} per piece)`);
    lines.push(`- Availability: ${med.availableStock > 0 ? `In Stock (${med.availableStock} pcs)` : "Out of Stock"}`);
    if (med.description) lines.push(`- Description: ${med.description}`);
    lines.push("");
  }

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
