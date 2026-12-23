import type { Metadata } from "next";
import { Link } from "@/i18n/navigation";
import { StoreShell } from "@/components/layout/StoreShell";
import { ProductCard } from "@/components/product/ProductCard";
import { getProducts } from "@/lib/catalog";
import { buildPageMetadata } from "@/lib/seo";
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
    path: "/search",
    title: isAr ? "نتائج البحث | باريس كوزمتيك" : "Arama Sonuçları | Paris Kozmetik",
    description: isAr
      ? "ابحثي في منتجات وأقسام باريس كوزمتيك."
      : "Paris Kozmetik ürün ve kategorilerinde arama yapın.",
    noindex: true,
  });
}

export default async function SearchPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  const { q } = await searchParams;
  const safeLocale: AppLocale = locale === "tr" ? "tr" : "ar";
  const isAr = safeLocale === "ar";
  const query = (q ?? "").trim();

  const results = query ? await getProducts({ search: query }) : [];

  return (
    <StoreShell>
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14">
        <h1 className="font-display text-3xl font-medium text-[var(--ink-primary)]">
          {isAr ? "نتائج البحث" : "Arama Sonuçları"}
        </h1>

        <form action="" method="get" className="mt-5 flex max-w-xl gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder={
              isAr
                ? "ابحثي عن عطر، مسك، عناية بالبشرة..."
                : "Parfüm, misk, cilt bakımı ara..."
            }
            className="flex-1 rounded-md border border-[var(--border-hairline)] bg-white px-4 py-2.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-[var(--ink-primary)] px-6 py-2.5 text-xs font-semibold text-white"
          >
            {isAr ? "بحث" : "Ara"}
          </button>
        </form>

        {query && (
          <p className="mt-4 text-xs text-[var(--ink-secondary)]">
            {isAr
              ? `تم العثور على ${results.length} نتيجة لـ «${query}»`
              : `“${query}” için ${results.length} sonuç bulundu`}
          </p>
        )}

        {query && results.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[var(--border-hairline)] bg-white p-10 text-center">
            <p className="text-sm text-[var(--ink-secondary)]">
              {isAr
                ? "لم نجد منتجات مطابقة لبحثك. جربي كلمة أخرى أو تصفحي جميع الأقسام."
                : "Aramanızla eşleşen ürün bulunamadı. Farklı bir kelime deneyin veya tüm kategorilere göz atın."}
            </p>
            <Link
              href="/categories"
              className="mt-5 inline-block rounded-md bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-semibold text-white"
            >
              {isAr ? "جميع الأقسام" : "Tüm Kategoriler"}
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </StoreShell>
  );
}
