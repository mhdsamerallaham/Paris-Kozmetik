import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { HeroSection } from "@/components/home/HeroSection";
import { CategoryStrip } from "@/components/home/CategoryStrip";
import { BestSellersSection } from "@/components/home/BestSellersSection";
import { EditorialSplit } from "@/components/home/EditorialSplit";
import { TikTokShowcaseSection } from "@/components/home/TikTokShowcaseSection";
import { VisitAndSocialSection } from "@/components/home/VisitAndSocialSection";
import { VisitorReviewsSection } from "@/components/home/VisitorReviewsSection";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { getCategories, getProducts } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";
import {
  absoluteAssetUrl,
  buildPageMetadata,
  getSiteUrl,
  localizedUrl,
} from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const t = await getTranslations({ locale: safeLocale, namespace: "meta" });

  return buildPageMetadata({
    locale: safeLocale,
    path: "",
    title: t("title"),
    description: t("description"),
    image:
      safeLocale === "ar"
        ? "/images/brand/og-ar.jpg"
        : "/images/brand/og-tr.jpg",
  });
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";

  const [categories, bestSellers] = await Promise.all([
    getCategories(),
    getProducts({ bestsellersOnly: true, limit: 5 }),
  ]);

  const siteUrl = getSiteUrl();
  const pageUrl = localizedUrl(safeLocale, "");
  const searchUrl = localizedUrl(safeLocale, "/search");
  const logoUrl = absoluteAssetUrl("/images/brand/logo.webp");

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: STORE_CONFIG.brandName[safeLocale],
        alternateName:
          safeLocale === "tr"
            ? STORE_CONFIG.brandName.ar
            : STORE_CONFIG.brandName.tr,
        url: siteUrl,
        logo: logoUrl,
        email: STORE_CONFIG.email,
        telephone: STORE_CONFIG.phoneDisplay,
        sameAs: [STORE_CONFIG.tiktokUrl],
      },
      {
        "@type": "LocalBusiness",
        "@id": `${siteUrl}/#localbusiness`,
        name: STORE_CONFIG.brandName[safeLocale],
        image: logoUrl,
        url: pageUrl,
        telephone: STORE_CONFIG.phoneDisplay,
        email: STORE_CONFIG.email,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Akşemsettin Cd. No:41",
          addressLocality: "Fatih",
          addressRegion: "İstanbul",
          postalCode: "34080",
          addressCountry: "TR",
        },
        sameAs: [STORE_CONFIG.tiktokUrl],
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: STORE_CONFIG.brandName[safeLocale],
        url: pageUrl,
        inLanguage: safeLocale === "ar" ? "ar" : "tr",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${searchUrl}?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AnnouncementBar />
      <SiteHeader />
      <main className="flex-1">
        <HeroSection />
        <CategoryStrip categories={categories} />
        <BestSellersSection products={bestSellers} />
        <EditorialSplit />
        <TikTokShowcaseSection />
        <VisitAndSocialSection />
        <VisitorReviewsSection />
      </main>
      <SiteFooter />
    </div>
  );
}
