import { getSiteUrl } from "@/lib/seo";
import type { SystemSettingsDTO } from "@/lib/validations/settings";
import type { MedicineDTO } from "@/types/inventory";

export function buildPharmacySchemas(settings: SystemSettingsDTO) {
  const baseUrl = getSiteUrl();
  const logo = settings.logoUrl?.startsWith("http")
    ? settings.logoUrl
    : `${baseUrl}${settings.logoUrl || "/brand-icon.svg"}`;

  const organization = {
    "@context": "https://schema.org",
    "@type": "Pharmacy",
    name: settings.pharmacyName,
    description:
      settings.tagline ??
      "Licensed pharmacy & clinical fulfillment with FEFO batch verification.",
    url: baseUrl,
    logo,
    telephone: settings.phone,
    email: settings.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings.address,
      addressCountry: "BD",
    },
    openingHours: settings.operatingHours,
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.pharmacyName,
    url: baseUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${baseUrl}/shop?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return [organization, website];
}

export function buildMedicineSchema(medicine: MedicineDTO, currency = "BDT") {
  const baseUrl = getSiteUrl();
  const url = `${baseUrl}/shop/${medicine.slug}`;
  const image = medicine.imageUrl?.startsWith("http")
    ? medicine.imageUrl
    : `${baseUrl}/brand-icon.svg`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: medicine.name,
    description:
      medicine.description ??
      `${medicine.name} (${medicine.genericName}) by ${medicine.manufacturer}.`,
    image,
    sku: medicine.sku,
    brand: { "@type": "Brand", name: medicine.manufacturer },
    category: medicine.categoryName,
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: currency,
      price: medicine.sellingPrice.toFixed(2),
      availability:
        medicine.availableStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
    },
  };
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };
}

export function buildMedicineListSchema(medicines: MedicineDTO[], name: string) {
  const baseUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: medicines.slice(0, 12).map((med, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${baseUrl}/shop/${med.slug}`,
      name: med.name,
    })),
  };
}
