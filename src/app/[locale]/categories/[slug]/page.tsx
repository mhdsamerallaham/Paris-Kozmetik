import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreShell } from "@/components/layout/StoreShell";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import {
  getCategories,
  getCategoryBySlug,
  getProducts,
  type SortOption,
} from "@/lib/catalog";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const cat = await getCategoryBySlug(slug);
  if (!cat) return {};
  const isAr = safeLocale === "ar";
  const name = isAr ? cat.name_ar : cat.name_tr;
  const desc =
    (isAr ? cat.description_ar : cat.description_tr) ||
    (isAr
      ? `تصفحي منتجات قسم ${name} في باريس كوزمتيك إسطنبول.`
      : `Paris Kozmetik İstanbul ${name} kategorisindeki ürünleri keşfedin.`);

  return buildPageMetadata({
    locale: safeLocale,
    path: `/categories/${slug}`,
    title: isAr ? `${name} | باريس كوزمتيك` : `${name} | Paris Kozmetik`,
    description: desc,
  });
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<{ sort?: string }>;
}) {
  const { locale, slug } = await params;
  const { sort } = await searchParams;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const sortOption: SortOption =
    sort === "price_asc" || sort === "price_desc" || sort === "newest"
      ? sort
      : "featured";

  const [allCategories, products] = await Promise.all([
    getCategories(),
    getProducts({ categorySlug: slug, sort: sortOption }),
  ]);

  const catName = isAr ? category.name_ar : category.name_tr;
  const catDesc = isAr ? category.description_ar : category.description_tr;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "الأقسام" : "Kategoriler", path: "/categories" },
    { name: catName, path: `/categories/${slug}` },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CatalogExplorer
        categories={allCategories}
        products={products}
        activeCategorySlug={slug}
        categoryDescription={catDesc}
        initialSort={sortOption}
        clientCategoryMode={false}
      />
    </StoreShell>
  );
}
