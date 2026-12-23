"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { ArrowRight, ArrowLeft, Truck, Clock, MapPin } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function EditorialSplit() {
  const t = useTranslations("editorial");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section
      id="editorial"
      className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 sm:py-12"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left Editorial Card: The Ritual */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#EFE7DC] sm:grid-cols-12">
          <div className="flex flex-col justify-between p-7 sm:col-span-7 sm:p-9">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
                {t("ritualEyebrow")}
              </p>
              <h2 className="font-display mt-3 text-2xl leading-[1.18] font-medium text-[var(--ink-primary)] sm:text-[1.95rem]">
                {t("ritualTitle")}
              </h2>
              <p className="mt-4 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-[13.5px]">
                {t("ritualBody")}
              </p>
            </div>

            <div className="mt-7">
              <Link
                href="/categories/musk"
                className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)] transition-opacity hover:opacity-75"
              >
                <span>{t("ritualCta")}</span>
                <ArrowIcon className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[240px] sm:col-span-5 sm:min-h-full">
            <Image
              src="/images/products/musk/caba2903.webp"
              alt={
                locale === "ar"
                  ? "مسك أبيض مركز من باريس كوزمتيك"
                  : "Paris Kozmetik Beyaz Misk Konsantre Yağ"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right Editorial Card: Our Promise */}
        <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#F5EFE6] sm:grid-cols-12">
          <div className="flex flex-col justify-center p-7 sm:col-span-7 sm:p-9">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
              {t("promiseEyebrow")}
            </p>
            <h2 className="font-display mt-2 text-2xl leading-snug font-medium text-[var(--ink-primary)] sm:text-[1.7rem]">
              {t("promiseTitle")}
            </h2>

            <ul className="mt-6 space-y-4">
              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white">
                  <Truck className="h-4 w-4 text-[var(--ink-primary)] stroke-[1.5]" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    {t("promises.shippingTitle")}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {t("promises.shippingDesc")}
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white">
                  <Clock className="h-4 w-4 text-[var(--ink-primary)] stroke-[1.5]" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    {t("promises.deliveryTitle")}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {t("promises.deliveryDesc")}
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white">
                  <MapPin className="h-4 w-4 text-[var(--ink-primary)] stroke-[1.5]" />
                </span>
                <div>
                  <h3 className="text-xs font-semibold text-[var(--ink-primary)]">
                    {t("promises.boutiqueTitle")}
                  </h3>
                  <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
                    {t("promises.boutiqueDesc")}
                  </p>
                </div>
              </li>
            </ul>
          </div>

          <div className="relative min-h-[240px] sm:col-span-5 sm:min-h-full">
            <Image
              src="/images/products/perfumes/eadc316b.webp"
              alt={
                locale === "ar"
                  ? "عطر شغف من باريس كوزمتيك"
                  : "Paris Kozmetik Shagaf Eau de Parfum"
              }
              fill
              sizes="(max-width: 1024px) 100vw, 25vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
