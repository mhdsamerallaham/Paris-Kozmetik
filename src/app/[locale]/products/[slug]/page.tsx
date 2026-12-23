import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { StoreShell } from "@/components/layout/StoreShell";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/product/ProductCard";
import { getProductBySlug } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";
import {
  absoluteAssetUrl,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  localizedUrl,
} from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const result = await getProductBySlug(slug);
  if (!result) return {};
  const isAr = safeLocale === "ar";
  const { product } = result;

  const title =
    (isAr ? product.seo_title_ar : product.seo_title_tr) ||
    (isAr
      ? `${product.name_ar} | باريس كوزمتيك`
      : `${product.name_tr} | Paris Kozmetik`);

  const description =
    (isAr ? product.seo_description_ar : product.seo_description_tr) ||
    (isAr ? product.short_description_ar : product.short_description_tr) ||
    (isAr
      ? `${product.name_ar} متوفر لدى باريس كوزمتيك في الفاتح إسطنبول.`
      : `${product.name_tr} Paris Kozmetik Fatih İstanbul mağazamızda ve WhatsApp siparişinde.`);

  return buildPageMetadata({
    locale: safeLocale,
    path: `/products/${slug}`,
    title,
    description,
    image: product.cover_image,
  });
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  const result = await getProductBySlug(slug);
  if (!result) notFound();

  const { product, related } = result;
  const name = isAr ? product.name_ar : product.name_tr;
  const catName = product.category
    ? isAr
      ? product.category.name_ar
      : product.category.name_tr
    : null;

  const productImages =
    product.images.length > 0
      ? product.images.map((i) => absoluteAssetUrl(i.url))
      : [absoluteAssetUrl(product.cover_image)];

  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description:
      (isAr ? product.description_ar : product.description_tr) ||
      (isAr ? product.short_description_ar : product.short_description_tr) ||
      undefined,
    image: productImages,
    brand: {
      "@type": "Brand",
      name: STORE_CONFIG.brandName[safeLocale],
    },
  };

  if (product.price_verified) {
    productJsonLd.offers = {
      "@type": "Offer",
      priceCurrency: "TRY",
      price: product.price_try,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      url: localizedUrl(safeLocale, `/products/${product.slug}`),
      seller: {
        "@type": "Organization",
        name: STORE_CONFIG.brandName[safeLocale],
      },
    };
  }

  const breadcrumbItems = [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "الأقسام" : "Kategoriler", path: "/categories" },
  ];
  if (product.category && catName) {
    breadcrumbItems.push({
      name: catName,
      path: `/categories/${product.category.slug}`,
    });
  }
  breadcrumbItems.push({ name, path: `/products/${product.slug}` });

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, breadcrumbItems);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]"
        >
          <Link href="/" className="hover:text-[var(--ink-primary)]">
            {isAr ? "الرئيسية" : "Ana Sayfa"}
          </Link>
          <span>/</span>
          <Link href="/categories" className="hover:text-[var(--ink-primary)]">
            {isAr ? "الأقسام" : "Kategoriler"}
          </Link>
          {product.category && catName && (
            <>
              <span>/</span>
              <Link
                href={`/categories/${product.category.slug}`}
                className="hover:text-[var(--ink-primary)]"
              >
                {catName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="font-medium text-[var(--ink-primary)]">{name}</span>
        </nav>

        <ProductDetailClient product={product} />

        {related.length > 0 && (
          <section className="mt-20 border-t border-[var(--border-hairline)] pt-12">
            <h2 className="font-display mb-7 text-2xl font-medium text-[var(--ink-primary)]">
              {isAr ? "منتجات مشابهة" : "Benzer Ürünler"}
            </h2>
            <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </StoreShell>
  );
}
