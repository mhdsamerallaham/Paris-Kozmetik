"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Truck, Clock, Info, MessageCircle, Mail } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { STORE_CONFIG } from "@/lib/store-config";
import type { AppLocale } from "@/i18n/routing";

export function SiteFooter() {
  const t = useTranslations("footer");
  const locale = useLocale() as AppLocale;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-vellum)] text-[var(--ink-primary)]">
      <div className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-3">
            <Image
              src="/images/brand/logo.webp"
              alt="Paris Kozmetik"
              width={156}
              height={34}
              className="h-7 w-auto object-contain"
            />
            <p className="mt-4 max-w-xs text-xs leading-relaxed text-[var(--ink-secondary)]">
              {t("tagline")}
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href={STORE_CONFIG.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
                aria-label="WhatsApp"
              >
                <MessageCircle className="h-4 w-4 stroke-[1.6]" />
              </a>
              <a
                href={STORE_CONFIG.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white px-3 text-[11px] font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
              >
                TikTok
              </a>
              <a
                href={`mailto:${STORE_CONFIG.email}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
                aria-label="Email"
              >
                <Mail className="h-4 w-4 stroke-[1.6]" />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
              {t("shopHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[var(--ink-secondary)]">
              <li>
                <Link href="/categories" className="hover:text-[var(--ink-primary)]">
                  {t("links.allProducts")}
                </Link>
              </li>
              <li>
                <Link href="/categories/perfumes" className="hover:text-[var(--ink-primary)]">
                  {t("links.perfumes")}
                </Link>
              </li>
              <li>
                <Link href="/categories/musk" className="hover:text-[var(--ink-primary)]">
                  {t("links.musk")}
                </Link>
              </li>
              <li>
                <Link href="/categories/skincare" className="hover:text-[var(--ink-primary)]">
                  {t("links.skincare")}
                </Link>
              </li>
              <li>
                <Link href="/categories/bouquets" className="hover:text-[var(--ink-primary)]">
                  {t("links.gifts")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Help */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
              {t("companyHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[var(--ink-secondary)]">
              <li>
                <Link href="/about" className="hover:text-[var(--ink-primary)]">
                  {t("links.about")}
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-[var(--ink-primary)]">
                  {t("links.journal")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--ink-primary)]">
                  {t("links.contact")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-[var(--ink-primary)]">
                  {t("links.faq")}
                </Link>
              </li>
              <li>
                <Link href="/shipping-returns" className="hover:text-[var(--ink-primary)]">
                  {t("links.shipping")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-primary)]">
              {t("contactHeading")}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-[var(--ink-secondary)]">
              <li>
                <a
                  href={STORE_CONFIG.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="inline-block font-medium text-[var(--ink-primary)] hover:underline"
                >
                  {STORE_CONFIG.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${STORE_CONFIG.email}`}
                  dir="ltr"
                  className="inline-block hover:text-[var(--ink-primary)]"
                >
                  {STORE_CONFIG.email}
                </a>
              </li>
              <li className="leading-relaxed">{STORE_CONFIG.address[locale]}</li>
            </ul>
          </div>

          {/* Verified Store Badges */}
          <div className="space-y-4 lg:col-span-3">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5]" />
              <div>
                <p className="text-xs font-semibold">{t("badges.shippingTitle")}</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {t("badges.shippingSub")}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5]" />
              <div>
                <p className="text-xs font-semibold">{t("badges.deliveryTitle")}</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {t("badges.deliverySub")}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-4 w-4 shrink-0 stroke-[1.5]" />
              <div>
                <p className="text-xs font-semibold">{t("badges.policyTitle")}</p>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {t("badges.policySub")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-2 border-t border-[var(--border-hairline)] pt-6 text-center text-[11px] text-[var(--ink-muted)] sm:flex-row sm:text-start">
          <p>{t("copyright", { year })}</p>
          <p dir="ltr">
            Made by{" "}
            <a
              href="https://www.samer.life/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[var(--ink-primary)] underline decoration-[var(--accent-gold)] underline-offset-4 transition-colors hover:text-[#4D0A23]"
            >
              Samer
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
