"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import {
  Search,
  SlidersHorizontal,
  X,
  Check,
  Sparkles,
  ArrowUpDown,
  RotateCcw,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import type { CategoryRecord, ProductRecord, SortOption } from "@/lib/catalog";
import type { AppLocale } from "@/i18n/routing";

function normalizeQuery(input: string): string {
  return input
    .toLocaleLowerCase("tr-TR")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .trim();
}

const PRICE_PRESETS = [
  { id: "under500", min: 0, max: 500, labelTr: "0 – 500 TL", labelAr: "أقل من 500 TL" },
  { id: "500to1500", min: 500, max: 1500, labelTr: "500 – 1.500 TL", labelAr: "500 – 1,500 TL" },
  { id: "1500to3500", min: 1500, max: 3500, labelTr: "1.500 – 3.500 TL", labelAr: "1,500 – 3,500 TL" },
  { id: "over3500", min: 3500, max: null, labelTr: "3.500 TL+", labelAr: "3,500 TL فأكثر" },
] as const;

interface CatalogExplorerProps {
  categories: CategoryRecord[];
  products: ProductRecord[];
  activeCategorySlug?: string | null;
  categoryDescription?: string | null;
  initialSort?: SortOption;
  /** When true, clicking categories filters client-side (used on /categories). When false, navigates to /categories/[slug]. */
  clientCategoryMode?: boolean;
}

export function CatalogExplorer({
  categories,
  products,
  activeCategorySlug = null,
  categoryDescription = null,
  initialSort = "featured",
  clientCategoryMode = false,
}: CatalogExplorerProps) {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";

  const [selectedSlug, setSelectedSlug] = useState<string | null>(
    activeCategorySlug
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [sort, setSort] = useState<SortOption>(initialSort);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [bestsellersOnly, setBestsellersOnly] = useState(false);
  const [verifiedPriceOnly, setVerifiedPriceOnly] = useState(false);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Sync body scroll lock when mobile filter drawer is open
  useEffect(() => {
    if (!mobileFilterOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileFilterOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileFilterOpen]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.slug === selectedSlug) ?? null,
    [categories, selectedSlug]
  );

  const filteredProducts = useMemo(() => {
    const q = normalizeQuery(searchQuery);
    const minNum = minPrice.trim() !== "" ? Number(minPrice) : null;
    const maxNum = maxPrice.trim() !== "" ? Number(maxPrice) : null;

    const list = products.filter((p) => {
      if (clientCategoryMode && selectedSlug) {
        const catMatch =
          p.category?.slug === selectedSlug ||
          (activeCategory && p.category_id === activeCategory.id);
        if (!catMatch) return false;
      }

      if (inStockOnly && p.stock <= 0) return false;
      if (bestsellersOnly && !p.is_bestseller) return false;
      if (verifiedPriceOnly && !p.price_verified) return false;

      if (minNum !== null && !Number.isNaN(minNum)) {
        if (!p.price_verified || p.price_try < minNum) return false;
      }
      if (maxNum !== null && !Number.isNaN(maxNum)) {
        if (!p.price_verified || p.price_try > maxNum) return false;
      }

      if (q.length > 0) {
        const haystack = normalizeQuery(
          [
            p.name_ar,
            p.name_tr,
            p.short_description_ar ?? "",
            p.short_description_tr ?? "",
            p.category?.name_ar ?? "",
            p.category?.name_tr ?? "",
          ].join(" ")
        );
        if (!haystack.includes(q)) return false;
      }

      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      const aOut = a.stock === 0 ? 1 : 0;
      const bOut = b.stock === 0 ? 1 : 0;
      if (aOut !== bOut) return aOut - bOut;

      if (sort === "price_asc") return a.price_try - b.price_try;
      if (sort === "price_desc") return b.price_try - a.price_try;
      if (sort === "featured") {
        if (a.is_bestseller !== b.is_bestseller) return a.is_bestseller ? -1 : 1;
      }
      return a.name_tr.localeCompare(b.name_tr, "tr");
    });

    return sorted;
  }, [
    products,
    clientCategoryMode,
    selectedSlug,
    activeCategory,
    inStockOnly,
    bestsellersOnly,
    verifiedPriceOnly,
    minPrice,
    maxPrice,
    searchQuery,
    sort,
  ]);

  const activeFilterCount =
    (clientCategoryMode && selectedSlug ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (bestsellersOnly ? 1 : 0) +
    (verifiedPriceOnly ? 1 : 0) +
    (minPrice.trim() !== "" || maxPrice.trim() !== "" ? 1 : 0);

  const hasAnyFilterOrSearch =
    activeFilterCount > 0 || searchQuery.trim().length > 0;

  function resetAllFilters() {
    if (clientCategoryMode) setSelectedSlug(null);
    setSearchQuery("");
    setInStockOnly(false);
    setBestsellersOnly(false);
    setVerifiedPriceOnly(false);
    setMinPrice("");
    setMaxPrice("");
  }

  function applyPricePreset(min: number, max: number | null) {
    const minStr = min > 0 ? String(min) : "";
    const maxStr = max !== null ? String(max) : "";
    if (minPrice === minStr && maxPrice === maxStr) {
      setMinPrice("");
      setMaxPrice("");
    } else {
      setMinPrice(minStr);
      setMaxPrice(maxStr);
    }
  }

  const pageTitle = activeCategory
    ? isAr
      ? activeCategory.name_ar
      : activeCategory.name_tr
    : isAr
      ? "جميع الأقسام والمنتجات"
      : "Tüm Kategoriler ve Ürünler";

  const pageDesc = activeCategory
    ? (isAr ? activeCategory.description_ar : activeCategory.description_tr) ||
      categoryDescription
    : isAr
      ? "استكشفي تشكيلة باريس كوزمتيك بسهولة عبر البحث أو التصفية حسب القسم والسعر."
      : "Paris Kozmetik koleksiyonunu arama, kategori ve fiyat filtreleriyle kolayca keşfedin.";

  const totalCategoryProducts = categories.reduce(
    (sum, c) => sum + (c.product_count ?? 0),
    0
  );

  // Reusable Filter Controls for both Desktop Sidebar and Mobile Drawer
  const renderFilterSections = (closeDrawerOnSelect = false) => (
    <div className="space-y-6">
      {/* Categories Section */}
      <div>
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {isAr ? "الأقسام" : "Kategoriler"}
        </h2>
        <ul className="max-h-[340px] space-y-1 overflow-y-auto pe-1">
          <li>
            {clientCategoryMode ? (
              <button
                type="button"
                onClick={() => {
                  setSelectedSlug(null);
                  if (closeDrawerOnSelect) setMobileFilterOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all ${
                  !selectedSlug
                    ? "bg-[#1A1A1A] text-white shadow-xs"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink-primary)]"
                }`}
              >
                <span>{isAr ? "جميع المنتجات" : "Tüm Ürünler"}</span>
                <span
                  dir="ltr"
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    !selectedSlug
                      ? "bg-white/20 text-white"
                      : "bg-[var(--bg-sand)] text-[var(--ink-secondary)]"
                  }`}
                >
                  {totalCategoryProducts || products.length}
                </span>
              </button>
            ) : (
              <Link
                href="/categories"
                onClick={() => {
                  if (closeDrawerOnSelect) setMobileFilterOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--bg-sand)] hover:text-[var(--ink-primary)]"
              >
                <span>{isAr ? "جميع المنتجات" : "Tüm Ürünler"}</span>
                <span
                  dir="ltr"
                  className="rounded-full bg-[var(--bg-sand)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ink-secondary)]"
                >
                  {totalCategoryProducts}
                </span>
              </Link>
            )}
          </li>

          {categories.map((cat) => {
            const isSelected = selectedSlug === cat.slug;
            const label = isAr ? cat.name_ar : cat.name_tr;
            const itemClass = `flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all ${
              isSelected
                ? "bg-[#4D0A23] text-white shadow-xs"
                : "text-[var(--ink-primary)]/85 hover:bg-[var(--bg-sand)] hover:text-[var(--ink-primary)]"
            }`;
            const badgeClass = `rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              isSelected
                ? "bg-white/20 text-white"
                : "bg-[var(--bg-sand)] text-[var(--ink-secondary)]"
            }`;

            return (
              <li key={cat.id}>
                {clientCategoryMode ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSlug(isSelected ? null : cat.slug);
                      if (closeDrawerOnSelect) setMobileFilterOpen(false);
                    }}
                    className={itemClass}
                  >
                    <span className="truncate">{label}</span>
                    <span dir="ltr" className={badgeClass}>
                      {cat.product_count ?? 0}
                    </span>
                  </button>
                ) : (
                  <Link
                    href={`/categories/${cat.slug}`}
                    onClick={() => {
                      if (closeDrawerOnSelect) setMobileFilterOpen(false);
                    }}
                    className={itemClass}
                  >
                    <span className="truncate">{label}</span>
                    <span dir="ltr" className={badgeClass}>
                      {cat.product_count ?? 0}
                    </span>
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Quick Toggles */}
      <div className="border-t border-[var(--border-hairline)] pt-5">
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {isAr ? "فلاتر سريعة" : "Hızlı Filtreler"}
        </h2>
        <div className="space-y-2.5">
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[var(--border-hairline)]/80 bg-[var(--bg-vellum)]/60 px-3 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]/40">
            <span>{isAr ? "المتوفر في المخزون فقط" : "Sadece Stokta Olanlar"}</span>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#1A1A1A]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[var(--border-hairline)]/80 bg-[var(--bg-vellum)]/60 px-3 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]/40">
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#C9A66B]" />
              {isAr ? "الأكثر مبيعاً" : "Çok Satanlar"}
            </span>
            <input
              type="checkbox"
              checked={bestsellersOnly}
              onChange={(e) => setBestsellersOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#1A1A1A]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[var(--border-hairline)]/80 bg-[var(--bg-vellum)]/60 px-3 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]/40">
            <span>{isAr ? "بأسعار محددة فقط" : "Fiyatı Belirli Ürünler"}</span>
            <input
              type="checkbox"
              checked={verifiedPriceOnly}
              onChange={(e) => setVerifiedPriceOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#1A1A1A]"
            />
          </label>
        </div>
      </div>

      {/* Price Range */}
      <div className="border-t border-[var(--border-hairline)] pt-5">
        <h2 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-[var(--ink-muted)]">
          {isAr ? "نطاق السعر (TL)" : "Fiyat Aralığı (TL)"}
        </h2>

        <div className="grid grid-cols-2 gap-1.5">
          {PRICE_PRESETS.map((preset) => {
            const minStr = preset.min > 0 ? String(preset.min) : "";
            const maxStr = preset.max !== null ? String(preset.max) : "";
            const active = minPrice === minStr && maxPrice === maxStr;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPricePreset(preset.min, preset.max)}
                className={`rounded-lg border px-2.5 py-2 text-[11px] font-medium transition-colors ${
                  active
                    ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
                    : "border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)] hover:border-[var(--ink-primary)]"
                }`}
              >
                {isAr ? preset.labelAr : preset.labelTr}
              </button>
            );
          })}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[10px] text-[var(--ink-muted)]">
              {isAr ? "من (TL)" : "Min (TL)"}
            </label>
            <input
              type="number"
              min={0}
              dir="ltr"
              placeholder="0"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-2.5 py-2 text-xs focus:border-[var(--ink-primary)] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-[10px] text-[var(--ink-muted)]">
              {isAr ? "إلى (TL)" : "Max (TL)"}
            </label>
            <input
              type="number"
              min={0}
              dir="ltr"
              placeholder="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-2.5 py-2 text-xs focus:border-[var(--ink-primary)] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {hasAnyFilterOrSearch && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-sand)]/70 py-2.5 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-sand)]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{isAr ? "مسح جميع الفلاتر" : "Tüm Filtreleri Temizle"}</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[var(--ink-muted)]"
      >
        <Link href="/" className="hover:text-[var(--ink-primary)]">
          {isAr ? "الرئيسية" : "Ana Sayfa"}
        </Link>
        <span>/</span>
        {activeCategory && !clientCategoryMode ? (
          <>
            <Link
              href="/categories"
              className="hover:text-[var(--ink-primary)]"
            >
              {isAr ? "جميع الأقسام" : "Tüm Kategoriler"}
            </Link>
            <span>/</span>
            <span className="font-medium text-[var(--ink-primary)]">
              {pageTitle}
            </span>
          </>
        ) : (
          <span className="font-medium text-[var(--ink-primary)]">
            {isAr ? "جميع الأقسام" : "Tüm Kategoriler"}
          </span>
        )}
      </nav>

      {/* Editorial Header Banner */}
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-gradient-to-br from-white via-[#FAF6F0] to-[#F3ECE2]/80 p-5 shadow-[0_6px_24px_rgba(26,26,26,0.03)] sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#4D0A23]">
              {isAr
                ? `باريس كوزمتيك • ${categories.length} قسماً`
                : `Paris Kozmetik • ${categories.length} Kategori`}
            </p>
            <h1 className="font-display mt-1.5 text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
              {pageTitle}
            </h1>
            {pageDesc && (
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                {pageDesc}
              </p>
            )}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto lg:min-w-[460px]">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr
                    ? "ابحثي بالاسم أو القسم..."
                    : "Ürün veya kategori ara..."
                }
                className="h-11 w-full rounded-xl border border-[var(--border-hairline)] bg-white ps-10 pe-9 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] shadow-2xs focus:border-[var(--ink-primary)] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-sand)] hover:text-[var(--ink-primary)]"
                  aria-label={isAr ? "مسح البحث" : "Aramayı temizle"}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-white px-4 text-xs font-semibold text-[var(--ink-primary)] shadow-2xs transition-colors hover:border-[var(--ink-primary)] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                <span>{isAr ? "تصفية" : "Filtrele"}</span>
                {activeFilterCount > 0 && (
                  <span
                    dir="ltr"
                    className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#4D0A23] px-1.5 text-[10px] font-bold text-white"
                  >
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="relative flex-1 sm:flex-initial">
                <ArrowUpDown className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortOption)}
                  aria-label={isAr ? "الترتيب" : "Sıralama"}
                  className="h-11 w-full appearance-none rounded-xl border border-[var(--border-hairline)] bg-white ps-9 pe-8 text-xs font-semibold text-[var(--ink-primary)] shadow-2xs focus:border-[var(--ink-primary)] focus:outline-none sm:w-auto"
                >
                  <option value="featured">
                    {isAr ? "المميزة أولاً" : "Öne Çıkanlar"}
                  </option>
                  <option value="price_asc">
                    {isAr ? "السعر: من الأقل" : "Fiyat: Artan"}
                  </option>
                  <option value="price_desc">
                    {isAr ? "السعر: من الأعلى" : "Fiyat: Azalan"}
                  </option>
                  <option value="newest">
                    {isAr ? "الأحدث" : "En Yeniler"}
                  </option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Single-Row Category Strip (no messy 5-row wrap) */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 lg:hidden">
        {clientCategoryMode ? (
          <button
            type="button"
            onClick={() => setSelectedSlug(null)}
            className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
              !selectedSlug
                ? "border-[#1A1A1A] bg-[#1A1A1A] text-white"
                : "border-[var(--border-hairline)] bg-white text-[var(--ink-secondary)]"
            }`}
          >
            {isAr ? "الكل" : "Tümü"}
          </button>
        ) : (
          <Link
            href="/categories"
            className="shrink-0 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2 text-xs font-semibold text-[var(--ink-secondary)]"
          >
            {isAr ? "الكل" : "Tümü"}
          </Link>
        )}

        {categories.map((cat) => {
          const isSelected = selectedSlug === cat.slug;
          const label = isAr ? cat.name_ar : cat.name_tr;
          const cls = `inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-colors ${
            isSelected
              ? "border-[#4D0A23] bg-[#4D0A23] text-white"
              : "border-[var(--border-hairline)] bg-white text-[var(--ink-primary)]"
          }`;

          return clientCategoryMode ? (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedSlug(isSelected ? null : cat.slug)}
              className={cls}
            >
              <span>{label}</span>
              <span
                dir="ltr"
                className={`text-[10px] ${
                  isSelected ? "text-white/80" : "text-[var(--ink-muted)]"
                }`}
              >
                ({cat.product_count ?? 0})
              </span>
            </button>
          ) : (
            <Link key={cat.id} href={`/categories/${cat.slug}`} className={cls}>
              <span>{label}</span>
              <span
                dir="ltr"
                className={`text-[10px] ${
                  isSelected ? "text-white/80" : "text-[var(--ink-muted)]"
                }`}
              >
                ({cat.product_count ?? 0})
              </span>
            </Link>
          );
        })}
      </div>

      {/* Main Content: Desktop Sidebar + Product Grid */}
      <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-2xl border border-[var(--border-hairline)] bg-white p-5 shadow-[0_4px_20px_rgba(26,26,26,0.03)]">
            {renderFilterSections(false)}
          </div>
        </aside>

        {/* Products Column */}
        <div className="lg:col-span-9">
          {/* Result Summary & Active Filter Chips */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--ink-secondary)]">
              {isAr
                ? `عرض ${filteredProducts.length} من أصل ${products.length} منتج`
                : `${products.length} üründen ${filteredProducts.length} tanesi gösteriliyor`}
            </p>

            {hasAnyFilterOrSearch && (
              <div className="flex flex-wrap items-center gap-1.5">
                {clientCategoryMode && activeCategory && (
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(null)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#4D0A23]/10 px-2.5 py-1 text-[11px] font-semibold text-[#4D0A23]"
                  >
                    <span>
                      {isAr ? activeCategory.name_ar : activeCategory.name_tr}
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    onClick={() => setInStockOnly(false)}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-sand)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)]"
                  >
                    <span>{isAr ? "متوفر فقط" : "Stokta"}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {bestsellersOnly && (
                  <button
                    type="button"
                    onClick={() => setBestsellersOnly(false)}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-sand)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)]"
                  >
                    <span>{isAr ? "الأكثر مبيعاً" : "Çok Satanlar"}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {verifiedPriceOnly && (
                  <button
                    type="button"
                    onClick={() => setVerifiedPriceOnly(false)}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-sand)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)]"
                  >
                    <span>{isAr ? "سعر محدد" : "Fiyatlı"}</span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                {(minPrice || maxPrice) && (
                  <button
                    type="button"
                    onClick={() => {
                      setMinPrice("");
                      setMaxPrice("");
                    }}
                    className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-sand)] px-2.5 py-1 text-[11px] font-medium text-[var(--ink-primary)]"
                  >
                    <span dir="ltr">
                      {minPrice || "0"} – {maxPrice || "∞"} TL
                    </span>
                    <X className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="text-[11px] font-semibold text-[#4D0A23] underline underline-offset-2"
                >
                  {isAr ? "مسح الكل" : "Temizle"}
                </button>
              </div>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-10 text-center sm:p-14">
              <Search className="mx-auto h-9 w-9 text-[var(--ink-muted)]/50 stroke-[1.4]" />
              <h2 className="font-display mt-3 text-xl font-medium text-[var(--ink-primary)]">
                {isAr
                  ? "لم نجد منتجات مطابقة"
                  : "Aramanıza uygun ürün bulunamadı"}
              </h2>
              <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
                {isAr
                  ? "جرّبي تعديل كلمة البحث أو إزالة بعض الفلاتر لعرض المزيد من المنتجات."
                  : "Daha fazla ürün görmek için arama kelimesini değiştirebilir veya filtreleri temizleyebilirsiniz."}
              </p>
              {hasAnyFilterOrSearch && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#332E2A]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{isAr ? "إعادة ضبط الفلاتر" : "Filtreleri Sıfırla"}</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? "تصفية المنتجات" : "Ürün Filtreleri"}
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileFilterOpen(false)}
          />
          <aside className="fixed inset-y-0 end-0 z-10 flex h-dvh w-[86%] max-w-sm flex-col bg-[#FAF6F0] text-[#1A1A1A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DDD2] bg-white px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-[#4D0A23]" />
                <h2 className="text-sm font-semibold">
                  {isAr ? "تصفية الأقسام والمنتجات" : "Kategoriler ve Filtreler"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#F3ECE2]"
                aria-label={isAr ? "إغلاق" : "Kapat"}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              {renderFilterSections(true)}
            </div>

            <div className="border-t border-[#E5DDD2] bg-white p-4">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A1A] py-3 text-xs font-semibold text-white"
              >
                <Check className="h-4 w-4" />
                <span>
                  {isAr
                    ? `عرض النتائج (${filteredProducts.length})`
                    : `Sonuçları Göster (${filteredProducts.length})`}
                </span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
