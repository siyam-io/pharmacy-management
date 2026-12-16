import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const DISALLOWED = ["/admin/", "/api/", "/checkout", "/dashboard", "/profile", "/login", "/register"];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: DISALLOWED },
      { userAgent: "Googlebot", allow: "/", disallow: DISALLOWED },
      { userAgent: "Bingbot", allow: "/", disallow: DISALLOWED },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: DISALLOWED },
      { userAgent: "GPTBot", allow: "/", disallow: DISALLOWED },
      { userAgent: "ChatGPT-User", allow: "/", disallow: DISALLOWED },
      { userAgent: "PerplexityBot", allow: "/", disallow: DISALLOWED },
      { userAgent: "ClaudeBot", allow: "/", disallow: DISALLOWED },
      { userAgent: "Google-Extended", allow: "/", disallow: DISALLOWED },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
