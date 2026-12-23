import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { getCategories, getProducts, type SortOption } from "@/lib/catalog";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;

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
    path: "/categories",
    title: isAr
      ? "جميع الأقسام والمنتجات | باريس كوزمتيك"
      : "Tüm Kategoriler ve Ürünler | Paris Kozmetik",
    description: isAr
      ? "تصفحي جميع أقسام ومنتجات باريس كوزمتيك في الفاتح إسطنبول: عطور، مسك، عناية بالبشرة، مكياج، مستلزمات الصالونات والهدايا."
      : "Paris Kozmetik Fatih İstanbul'daki tüm kategorileri ve ürünleri keşfedin: parfüm, misk, cilt bakımı, makyaj, kuaför malzemeleri ve hediyelikler.",
  });
}

export default async function AllCategoriesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { locale } = await params;
  const { sort } = await searchParams;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  const sortOption: SortOption =
    sort === "price_asc" || sort === "price_desc" || sort === "newest"
      ? sort
      : "featured";

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({ sort: sortOption }),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "جميع الأقسام" : "Tüm Kategoriler", path: "/categories" },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CatalogExplorer
        categories={categories}
        products={products}
        initialSort={sortOption}
        clientCategoryMode
      />
    </StoreShell>
  );
}
