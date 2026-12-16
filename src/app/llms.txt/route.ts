import { getSiteUrl } from "@/lib/seo";
import { getPublicCategories, getPublicMedicines, getPublicSettings } from "@/services/storefront.service";

export async function GET() {
  const baseUrl = getSiteUrl();
  const [settings, categories, medData] = await Promise.all([
    getPublicSettings(),
    getPublicCategories(),
    getPublicMedicines({ inStock: true, limit: 15 }),
  ]);

  const lines: string[] = [
    `# ${settings.pharmacyName}`,
    "",
    `> ${settings.tagline ?? "Licensed Pharmacy & Clinical Fulfillment with FEFO batch verification."}`,
    "",
    `- Website: ${baseUrl}`,
    `- Shop Catalog: ${baseUrl}/shop`,
    `- Phone: ${settings.phone}`,
    `- Email: ${settings.email}`,
    `- Address: ${settings.address}`,
    `- Operating Hours: ${settings.operatingHours}`,
    `- Delivery Charges: Inside Dhaka ${settings.currency} ${settings.codChargeInsideDhaka}, Outside Dhaka ${settings.currency} ${settings.codChargeOutsideDhaka}`,
    "",
    "## Key Pages",
    `- [All Medicines](${baseUrl}/shop)`,
    `- [Full AI Catalog Feed](${baseUrl}/llms-full.txt)`,
    `- [Delivery Policy](${baseUrl}/delivery-policy)`,
    `- [Return Policy](${baseUrl}/return-policy)`,
    `- [Health Guides](${baseUrl}/health-blog)`,
    `- [FAQ](${baseUrl}/faq)`,
    "",
    "## Categories",
    ...categories.map(
      (c) => `- [${c.name}](${baseUrl}/shop?category=${c.slug}) (${c._count.medicines} active medicines)`
    ),
    "",
    "## Featured In-Stock Medicines",
    ...medData.items.map(
      (m) =>
        `- [${m.name} (${m.genericName})](${baseUrl}/shop/${m.slug}) — ${settings.currency} ${m.sellingPrice.toFixed(2)} / ${m.unitType} (${m.availableStock} pcs in stock)`
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
