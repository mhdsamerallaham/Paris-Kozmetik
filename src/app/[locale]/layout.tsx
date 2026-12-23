import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import {
  Cormorant_Garamond,
  Montserrat,
  El_Messiri,
  IBM_Plex_Sans_Arabic,
} from "next/font/google";
import { routing, type AppLocale } from "@/i18n/routing";
import { STORE_CONFIG } from "@/lib/store-config";
import { absoluteAssetUrl, getSiteUrl, isIndexingAllowed } from "@/lib/seo";
import { CartProvider } from "@/components/cart/CartProvider";
import { CartDrawer } from "@/components/cart/CartDrawer";
import "../globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const elMessiri = El_Messiri({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-el-messiri",
  display: "swap",
});

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-arabic",
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = hasLocale(routing.locales, locale)
    ? locale
    : routing.defaultLocale;
  const t = await getTranslations({ locale: safeLocale, namespace: "meta" });
  const allowIndex = isIndexingAllowed();
  const siteUrl = getSiteUrl();
  const isAr = safeLocale === "ar";
  const defaultOgImage = absoluteAssetUrl(
    isAr ? "/images/brand/og-ar.jpg" : "/images/brand/og-tr.jpg"
  );

  return {
    metadataBase: new URL(siteUrl),
    title: t("title"),
    description: t("description"),
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon.png", type: "image/png", sizes: "192x192" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico",
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
    robots: allowIndex
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "website",
      siteName: STORE_CONFIG.brandName[safeLocale],
      locale: isAr ? "ar_AR" : "tr_TR",
      alternateLocale: [isAr ? "tr_TR" : "ar_AR"],
      title: t("title"),
      description: t("description"),
      images: [{ url: defaultOgImage, alt: STORE_CONFIG.brandName[safeLocale] }],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: [defaultOgImage],
    },
    verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
      ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
      : undefined,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${cormorant.variable} ${montserrat.variable} ${elMessiri.variable} ${ibmArabic.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[var(--bg-vellum)] text-[var(--ink-primary)] antialiased"
      >
        <NextIntlClientProvider locale={locale} messages={messages}>
          <CartProvider>
            {children}
            <CartDrawer />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
