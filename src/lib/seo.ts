import type { Metadata } from "next";
import { STORE_CONFIG } from "@/lib/store-config";
import type { AppLocale } from "@/i18n/routing";

export const CANONICAL_HOST = "pariskozmetik.com";

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    STORE_CONFIG.siteUrl ||
    `https://${CANONICAL_HOST}`;
  const withProtocol = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(withProtocol);
    return parsed.origin;
  } catch {
    return `https://${CANONICAL_HOST}`;
  }
}

/**
 * Returns whether search engines should index this deployment.
 * Always blocks Vercel preview deployments; otherwise respects NEXT_PUBLIC_INDEXING_ENABLED
 * (defaults to true in production unless explicitly set to "false").
 */
export function isIndexingAllowed(): boolean {
  if (process.env.VERCEL_ENV === "preview") {
    return false;
  }
  if (process.env.NEXT_PUBLIC_INDEXING_ENABLED === "false") {
    return false;
  }
  return true;
}

/**
 * Builds a locale-aware path with Turkish at root (/) and Arabic under /ar.
 */
export function localizedPath(locale: AppLocale, path = ""): string {
  const clean =
    path === "" || path === "/"
      ? ""
      : path.startsWith("/")
        ? path.replace(/\/+$/, "")
        : `/${path.replace(/\/+$/, "")}`;

  if (locale === "tr") {
    return clean || "/";
  }
  return `/ar${clean}`;
}

/**
 * Builds a full absolute URL for the given locale and path.
 */
export function localizedUrl(locale: AppLocale, path = ""): string {
  const base = getSiteUrl();
  const rel = localizedPath(locale, path);
  return rel === "/" ? `${base}/` : `${base}${rel}`;
}

/**
 * Safely converts a relative asset path or external URL into an absolute URL.
 */
export function absoluteAssetUrl(url: string | null | undefined): string {
  const base = getSiteUrl();
  if (!url) return `${base}/images/brand/logo.webp`;
  if (/^https?:\/\//i.test(url)) return url;
  return `${base}${url.startsWith("/") ? url : `/${url}`}`;
}

export function buildPageMetadata(options: {
  locale: AppLocale;
  path: string;
  title: string;
  description: string;
  image?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
}): Metadata {
  const {
    locale,
    path,
    title,
    description,
    image,
    noindex = false,
    type = "website",
  } = options;

  const isAr = locale === "ar";
  const trUrl = localizedUrl("tr", path);
  const arUrl = localizedUrl("ar", path);
  const canonicalUrl = isAr ? arUrl : trUrl;
  const defaultOgPath = isAr
    ? "/images/brand/og-ar.jpg"
    : "/images/brand/og-tr.jpg";
  const ogImage = absoluteAssetUrl(image || defaultOgPath);
  const isDefaultOg = !image || image.endsWith("og-ar.jpg") || image.endsWith("og-tr.jpg");
  const allowIndex = !noindex && isIndexingAllowed();

  return {
    title,
    description,
    robots: allowIndex
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : {
          index: false,
          follow: false,
        },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        tr: trUrl,
        ar: arUrl,
        "x-default": trUrl,
      },
    },
    openGraph: {
      type,
      url: canonicalUrl,
      siteName: STORE_CONFIG.brandName[locale],
      locale: isAr ? "ar_AR" : "tr_TR",
      alternateLocale: [isAr ? "tr_TR" : "ar_AR"],
      title,
      description,
      images: [
        isDefaultOg
          ? {
              url: ogImage,
              width: 1200,
              height: 630,
              type: "image/jpeg",
              alt: title,
            }
          : {
              url: ogImage,
              alt: title,
            },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export function buildBreadcrumbJsonLd(
  locale: AppLocale,
  items: Array<{ name: string; path: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: localizedUrl(locale, item.path),
    })),
  };
}
