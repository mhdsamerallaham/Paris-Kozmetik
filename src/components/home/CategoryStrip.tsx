"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CategoryRecord } from "@/lib/catalog";
import type { AppLocale } from "@/i18n/routing";

const ICON_IMAGE_MAP: Record<string, string> = {
  perfumes: "/images/icons/perfumes.webp",
  musk: "/images/icons/musk.webp",
  skincare: "/images/icons/skincare.webp",
  cosmetics: "/images/icons/cosmetics.webp",
  lenses: "/images/icons/lenses.webp",
  electronics: "/images/icons/electronics.webp",
  bouquets: "/images/icons/bouquets.webp",
};

export function CategoryStrip({ categories }: { categories: CategoryRecord[] }) {
  const t = useTranslations("categories");
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";

  // 7 featured categories + 1 "All Categories" = 8 items (always even: 4x2 mobile/tablet, 8x1 desktop)
  const featured = categories.slice(0, 7);

  return (
    <section
      id="categories"
      aria-label={t("sectionTitle")}
      className="relative z-10 mx-auto -mt-8 max-w-[1320px] px-4 sm:-mt-10 sm:px-6"
    >
      <div className="rounded-2xl border border-[var(--border-hairline)] bg-white/95 px-3 py-6 shadow-[0_10px_32px_rgba(26,26,26,0.06)] backdrop-blur-sm sm:px-6 sm:py-7">
        <div className="grid grid-cols-4 gap-x-2 gap-y-5 lg:grid-cols-8 lg:gap-x-3">
          {featured.map((cat) => {
            const iconSrc = ICON_IMAGE_MAP[cat.slug] ?? "/images/icons/all.webp";
            const label = isAr ? cat.name_ar : cat.name_tr;
            return (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="group flex flex-col items-center gap-2.5 text-center"
              >
                <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[#EAE0D5] bg-[#F7EFE7] shadow-[0_3px_10px_rgba(77,10,35,0.06)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#C9A66B] group-hover:shadow-[0_8px_18px_rgba(77,10,35,0.12)] sm:h-[74px] sm:w-[74px]">
                  <Image
                    src={iconSrc}
                    alt={label}
                    fill
                    sizes="74px"
                    className="object-cover scale-[1.08] transition-transform duration-300 group-hover:scale-[1.15]"
                  />
                </div>
                <span className="line-clamp-2 max-w-[92px] text-[11px] leading-tight font-medium text-[var(--ink-primary)]/90 transition-colors group-hover:text-[#4D0A23] sm:text-xs">
                  {label}
                </span>
              </Link>
            );
          })}

          {/* 8th item: All Categories */}
          <Link
            href="/categories"
            className="group flex flex-col items-center gap-2.5 text-center"
          >
            <div className="relative h-16 w-16 overflow-hidden rounded-full border border-[#C9A66B]/60 bg-[#F7EFE7] shadow-[0_3px_10px_rgba(77,10,35,0.08)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-[#4D0A23] group-hover:shadow-[0_8px_18px_rgba(77,10,35,0.15)] sm:h-[74px] sm:w-[74px]">
              <Image
                src="/images/icons/all.webp"
                alt={t("viewAll")}
                fill
                sizes="74px"
                className="object-cover scale-[1.08] transition-transform duration-300 group-hover:scale-[1.15]"
              />
            </div>
            <span className="line-clamp-2 max-w-[92px] text-[11px] leading-tight font-semibold text-[#4D0A23] sm:text-xs">
              {t("viewAll")} ({categories.length})
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
