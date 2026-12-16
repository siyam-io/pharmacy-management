import * as React from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Pill } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { JsonLd } from "@/components/shared/JsonLd";
import { buildMetadata } from "@/lib/seo";
import { buildBreadcrumbSchema, buildMedicineSchema } from "@/lib/structured-data";
import { formatCurrency } from "@/lib/utils";
import { getPublicMedicineBySlug, getPublicSettings } from "@/services/storefront.service";
import { MedicineCard } from "@/components/store/medicine-card";
import { MedicineDetailActions } from "@/components/store/medicine-detail-actions";

interface MedicineDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: MedicineDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [data, settings] = await Promise.all([getPublicMedicineBySlug(slug), getPublicSettings()]);
  if (!data) {
    return buildMetadata({ title: "Medicine Not Found", description: "Requested medicine could not be found.", path: `/shop/${slug}`, noIndex: true });
  }
  const { medicine } = data;
  return buildMetadata({
    title: `${medicine.name} (${medicine.genericName})`,
    description:
      medicine.description ??
      `Buy ${medicine.name} (${medicine.genericName}) by ${medicine.manufacturer} at ${settings.pharmacyName}. FEFO batch verified.`,
    path: `/shop/${medicine.slug}`,
    siteName: settings.pharmacyName,
    image: medicine.imageUrl,
    keywords: [medicine.name, medicine.genericName, medicine.manufacturer, medicine.categoryName, medicine.sku],
  });
}

async function MedicineDetailContent({ slug }: { slug: string }) {
  await connection();
  const [data, settings] = await Promise.all([getPublicMedicineBySlug(slug), getPublicSettings()]);
  if (!data) notFound();

  const { medicine, related } = data;
  const outOfStock = medicine.availableStock <= 0;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:space-y-12 sm:px-6 sm:py-10">
      <JsonLd
        data={[
          buildMedicineSchema(medicine, settings.currency),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Shop", path: "/shop" },
            { name: medicine.name, path: `/shop/${medicine.slug}` },
          ]),
        ]}
      />

      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/shop" className="hover:text-foreground">Shop</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page" className="font-medium text-foreground">{medicine.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="flex aspect-[4/3] items-center justify-center rounded-2xl border border-border bg-card p-6 sm:p-8">
          {medicine.imageUrl ? (
            <Image
              src={medicine.imageUrl}
              alt={`${medicine.name} (${medicine.genericName}) by ${medicine.manufacturer}`}
              width={480}
              height={360}
              priority
              fetchPriority="high"
              sizes="(max-width: 768px) 100vw, 50vw"
              className="h-full w-full rounded-xl object-contain"
            />
          ) : (
            <Pill className="h-24 w-24 text-primary/40" aria-hidden="true" />
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="info">{medicine.categoryName}</Badge>
            <Badge variant={outOfStock ? "danger" : "success"}>
              {outOfStock ? "Out of Stock" : `${medicine.availableStock} pcs available`}
            </Badge>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{medicine.name}</h1>
          <p className="text-sm text-muted-foreground">
            Generic: <span className="font-medium text-foreground">{medicine.genericName}</span> • Manufacturer: {medicine.manufacturer}
          </p>
          <p className="text-2xl font-semibold text-primary tabular-nums">
            {formatCurrency(medicine.sellingPrice, settings.currency)}{" "}
            <span className="text-sm font-normal text-muted-foreground">/ {medicine.unitType}</span>
          </p>
          {medicine.description && <p className="text-sm leading-relaxed text-muted-foreground">{medicine.description}</p>}
          <MedicineDetailActions medicine={medicine} />
        </div>
      </div>

      <section aria-labelledby="specs-heading" className="rounded-xl border border-border bg-card p-5 sm:p-6">
        <h2 id="specs-heading" className="mb-4 text-base font-semibold text-foreground">Clinical &amp; Product Specifications</h2>
        <table className="w-full text-left text-sm">
          <tbody className="divide-y divide-border">
            <tr><th scope="row" className="w-44 py-2 font-medium text-muted-foreground">Generic Name</th><td className="py-2 text-foreground">{medicine.genericName}</td></tr>
            <tr><th scope="row" className="py-2 font-medium text-muted-foreground">Manufacturer</th><td className="py-2 text-foreground">{medicine.manufacturer}</td></tr>
            <tr><th scope="row" className="py-2 font-medium text-muted-foreground">SKU</th><td className="py-2 font-mono text-xs text-foreground">{medicine.sku}</td></tr>
            <tr><th scope="row" className="py-2 font-medium text-muted-foreground">Category</th><td className="py-2 text-foreground">{medicine.categoryName}</td></tr>
            <tr><th scope="row" className="py-2 font-medium text-muted-foreground">Unit &amp; Pack Size</th><td className="py-2 text-foreground tabular-nums">{medicine.unitType} ({medicine.piecesPerStrip} pcs/unit)</td></tr>
            <tr><th scope="row" className="py-2 font-medium text-muted-foreground">Fulfillment</th><td className="py-2 text-foreground">FEFO Earliest-Expiry Batch Verified</td></tr>
          </tbody>
        </table>
      </section>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Related Medicines</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {related.map((m) => <MedicineCard key={m.id} medicine={m} />)}
          </div>
        </section>
      )}
    </div>
  );
}

export default async function MedicineDetailPage({ params }: MedicineDetailPageProps) {
  const { slug } = await params;
  return (
    <React.Suspense fallback={<div className="mx-auto max-w-7xl p-8 text-sm text-muted-foreground">Loading medicine details...</div>}>
      <MedicineDetailContent slug={slug} />
    </React.Suspense>
  );
}
