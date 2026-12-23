import type { MetadataRoute } from "next";
import { getSiteUrl, isIndexingAllowed } from "@/lib/seo";

export const dynamic = "force-dynamic";

const PRIVATE_PATHS = [
  "/admin",
  "/admin/",
  "/api/",
  "/cart",
  "/ar/cart",
  "/order/",
  "/ar/order/",
  "/search",
  "/ar/search",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  if (!isIndexingAllowed()) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
      sitemap: `${siteUrl}/sitemap.xml`,
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      // Allow AI search & citation bots for GEO visibility
      {
        userAgent: [
          "OAI-SearchBot",
          "PerplexityBot",
          "Claude-SearchBot",
          "Google-Extended",
        ],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
      // Disallow AI model training crawlers
      {
        userAgent: ["GPTBot", "CCBot", "ClaudeBot"],
        disallow: "/",
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
