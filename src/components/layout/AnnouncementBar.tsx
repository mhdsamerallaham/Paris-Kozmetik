"use client";

import { useLocale, useTranslations } from "next-intl";
import { Truck, Clock, Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/navigation";

export function AnnouncementBar() {
  const t = useTranslations("announcement");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const nextLocale = locale === "ar" ? "tr" : "ar";

  function handleSwitchLocale() {
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <div className="bg-[var(--bg-announcement)] border-b border-[var(--border-hairline)] text-[var(--ink-primary)]">
      <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-3 px-4 py-2 text-[11px] sm:px-6 sm:text-xs">
        <div className="flex flex-1 flex-wrap items-center justify-center gap-x-5 gap-y-1 sm:justify-center">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Truck className="h-3.5 w-3.5 shrink-0 stroke-[1.6]" aria-hidden="true" />
            <span>{t("freeShipping")}</span>
          </span>
          <span
            className="hidden h-3 w-px bg-[var(--ink-muted)]/35 md:inline-block"
            aria-hidden="true"
          />
          <span className="hidden items-center gap-1.5 text-[var(--ink-secondary)] md:inline-flex">
            <Clock className="h-3.5 w-3.5 shrink-0 stroke-[1.6]" aria-hidden="true" />
            <span>{t("delivery")}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={handleSwitchLocale}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/80 px-2.5 py-0.5 text-[11px] font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
          aria-label={t("switchLang")}
        >
          <Globe className="h-3 w-3 stroke-[1.7]" aria-hidden="true" />
          <span>{t("switchLang")}</span>
        </button>
      </div>
    </div>
  );
}
