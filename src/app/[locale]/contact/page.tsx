import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { VisitAndSocialSection } from "@/components/home/VisitAndSocialSection";
import { STORE_CONFIG } from "@/lib/store-config";
import {
  absoluteAssetUrl,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  localizedUrl,
} from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  return buildPageMetadata({
    locale: safeLocale,
    path: "/contact",
    title: isAr ? "تواصل معنا | باريس كوزمتيك" : "İletişim | Paris Kozmetik",
    description: isAr
      ? "عنوان متجر باريس كوزمتيك في الفاتح إسطنبول (شارع أكشمس الدين رقم 41)، خرائط غوغل، رقم واتساب والبريد الإلكتروني."
      : "Paris Kozmetik Fatih İstanbul mağaza adresi (Akşemsettin Cd. No:41), Google Haritalar konumu, WhatsApp hattı ve iletişim bilgileri.",
  });
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "تواصل معنا" : "İletişim", path: "/contact" },
  ]);

  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: STORE_CONFIG.brandName[safeLocale],
    image: absoluteAssetUrl("/images/brand/logo.webp"),
    url: localizedUrl(safeLocale, "/contact"),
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
  };

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <div className="mx-auto max-w-[1320px] px-4 pt-12 sm:px-6">
        <h1 className="font-display text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
          {isAr ? "تواصل معنا" : "İletişim"}
        </h1>
        <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
          {isAr
            ? "يقع متجر باريس كوزمتيك في حي أكشمس الدين بمنطقة الفاتح في إسطنبول. يمكنك زيارتنا مباشرة في المتجر أو الطلب والاستفسار باللغتين العربية والتركية عبر واتساب."
            : "Paris Kozmetik mağazamız İstanbul Fatih Akşemsettin Caddesi'ndedir. Mağazamızı ziyaret edebilir veya Türkçe ve Arapça olarak WhatsApp üzerinden hızlıca sipariş ve bilgi alabilirsiniz."}
        </p>
      </div>
      <div className="mt-6">
        <VisitAndSocialSection />
      </div>
    </StoreShell>
  );
}
