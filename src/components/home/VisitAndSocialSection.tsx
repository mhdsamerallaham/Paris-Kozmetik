"use client";

import { useLocale, useTranslations } from "next-intl";
import { MapPin, MessageCircle, Mail, ExternalLink } from "lucide-react";
import { STORE_CONFIG } from "@/lib/store-config";
import type { AppLocale } from "@/i18n/routing";

export function VisitAndSocialSection() {
  const t = useTranslations("visit");
  const locale = useLocale() as AppLocale;

  return (
    <section
      id="visit"
      className="border-t border-[var(--border-hairline)] bg-[var(--bg-sand)]/60 py-16 sm:py-20"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
        {/* Store Info + WhatsApp + TikTok */}
        <div className="lg:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
            {t("eyebrow")}
          </p>
          <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-[var(--ink-primary)] sm:text-[2.1rem]">
            {t("title")}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {t("description")}
          </p>

          <div className="mt-6 space-y-3 rounded-xl border border-[var(--border-hairline)] bg-white/80 p-5">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)] stroke-[1.6]"
                aria-hidden="true"
              />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                  {t("addressLabel")}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--ink-primary)]">
                  {STORE_CONFIG.address[locale]}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-[var(--border-hairline)]/60 pt-3">
              <Mail
                className="h-4 w-4 shrink-0 text-[var(--ink-primary)] stroke-[1.6]"
                aria-hidden="true"
              />
              <a
                href={`mailto:${STORE_CONFIG.email}`}
                dir="ltr"
                className="text-xs font-medium text-[var(--ink-primary)] hover:underline"
              >
                {STORE_CONFIG.email}
              </a>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={STORE_CONFIG.whatsappBaseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md bg-[var(--ink-primary)] px-5 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
            >
              <MessageCircle className="h-4 w-4 stroke-[1.7]" aria-hidden="true" />
              <span>{t("whatsappCta")}</span>
            </a>

            <a
              href={STORE_CONFIG.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-md border border-[var(--ink-primary)]/25 bg-white px-5 py-3 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
            >
              <span>{t("tiktokCta")}</span>
              <span dir="ltr" className="text-[var(--ink-muted)]">
                {STORE_CONFIG.tiktokHandle}
              </span>
              <ExternalLink className="h-3.5 w-3.5 stroke-[1.6]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Responsive Lazy-loaded Google Maps */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white shadow-[0_12px_32px_rgba(26,26,26,0.06)]">
            <div className="relative aspect-[16/10] w-full">
              <iframe
                src={STORE_CONFIG.googleMapsEmbedUrl}
                title={t("mapTitle")}
                loading="lazy"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
