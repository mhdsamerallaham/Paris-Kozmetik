"use client";

import { useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import { StoreShell } from "@/components/layout/StoreShell";

export default function LocaleNotFound() {
  const locale = useLocale();
  const isAr = locale === "ar";

  return (
    <StoreShell>
      <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center sm:py-28">
        <p
          dir="ltr"
          className="text-xs font-semibold uppercase tracking-[0.25em] text-[#4D0A23]"
        >
          404
        </p>
        <h1 className="font-display mt-3 text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
          {isAr ? "الصفحة غير موجودة" : "Aradığınız Sayfa Bulunamadı"}
        </h1>
        <p className="mt-3 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
          {isAr
            ? "يبدو أن الرابط الذي تبحثين عنه غير متوفر أو تم نقله. يمكنك العودة إلى الصفحة الرئيسية أو تصفح جميع الأقسام."
            : "Aradığınız sayfa kaldırılmış veya adresi değişmiş olabilir. Ana sayfaya dönebilir veya tüm kategorilerimizi inceleyebilirsiniz."}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="rounded-md bg-[var(--ink-primary)] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
          >
            {isAr ? "العودة للرئيسية" : "Ana Sayfaya Dön"}
          </Link>
          <Link
            href="/categories"
            className="rounded-md border border-[var(--border-hairline)] bg-white px-6 py-3 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
          >
            {isAr ? "تصفح الأقسام" : "Kategorileri Keşfet"}
          </Link>
        </div>
      </div>
    </StoreShell>
  );
}
