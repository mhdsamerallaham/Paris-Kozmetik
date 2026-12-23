"use client";

import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import type { ProductRecord } from "@/lib/catalog";

export function BestSellersSection({
  products,
}: {
  products: ProductRecord[];
}) {
  const t = useTranslations("bestSellers");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      id="best-sellers"
      className="mx-auto max-w-[1320px] px-4 pt-16 pb-12 sm:px-6 sm:pt-20 sm:pb-16"
    >
      <div className="mb-8 flex items-end justify-between gap-4">
        <h2 className="font-display text-2xl font-medium tracking-tight text-[var(--ink-primary)] sm:text-3xl">
          {t("title")}
        </h2>
        <Link
          href="/categories"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)]"
        >
          <span>{t("viewAll")}</span>
          <ArrowIcon className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
        </Link>
      </div>

      {/* Desktop: 5 columns | Mobile: 2 columns */}
      <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
