import type { Metadata } from "next";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "https://siyam-pharmacy-management.vercel.app");
  return raw.replace(/\/+$/, "");
}

export interface BuildMetadataOptions {
  title: string;
  description: string;
  path?: string;
  siteName?: string;
  keywords?: string[];
  image?: string | null;
  noIndex?: boolean;
  type?: "website" | "article";
}

export function buildMetadata({
  title,
  description,
  path = "/",
  siteName = "MedCare Pharmacy",
  keywords,
  image,
  noIndex = false,
  type = "website",
}: BuildMetadataOptions): Metadata {
  const baseUrl = getSiteUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${baseUrl}${normalizedPath === "/" ? "" : normalizedPath}`;
  const ogImage = image && image.startsWith("http") ? image : `${baseUrl}${image || "/brand-icon.svg"}`;

  return {
    title: title.includes(siteName) ? title : `${title} | ${siteName}`,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: { canonical: canonicalUrl },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
        },
    openGraph: {
      type,
      title,
      description,
      url: canonicalUrl,
      siteName,
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}
