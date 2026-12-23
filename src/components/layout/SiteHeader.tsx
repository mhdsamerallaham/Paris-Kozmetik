"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Search, ShoppingBag, Menu, X, Globe, MessageCircle } from "lucide-react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { buildWhatsAppUrl } from "@/lib/store-config";

export function SiteHeader() {
  const t = useTranslations("nav");
  const tAnn = useTranslations("announcement");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openDrawer } = useCart();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const nextLocale = locale === "ar" ? "tr" : "ar";

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  const navItems = [
    { href: "/categories", label: t("categories") },
    { href: "/categories/perfumes", label: locale === "ar" ? "العطور" : "Parfümler" },
    { href: "/about", label: t("about") },
    { href: "/blog", label: t("journal") },
    { href: "/contact", label: t("contact") },
  ];

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  function handleSwitchLocale() {
    setMobileOpen(false);
    router.replace(pathname, { locale: nextLocale });
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)]/80 bg-[var(--bg-vellum)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-4 px-4 sm:h-[74px] sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-sand)] lg:hidden"
            aria-label={t("menuLabel")}
          >
            <Menu className="h-5 w-5 stroke-[1.6]" />
          </button>

          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 focus-visible:rounded-md"
            aria-label={locale === "ar" ? "باريس كوزمتيك" : "Paris Kozmetik"}
          >
            <Image
              src="/images/brand/logo.webp"
              alt="Paris Kozmetik"
              width={168}
              height={36}
              priority
              className="h-7 w-auto object-contain sm:h-8"
            />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium tracking-wide text-[var(--ink-primary)]/85 transition-colors hover:text-[var(--ink-primary)]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-sand)]"
              aria-label={t("searchLabel")}
              aria-expanded={searchOpen}
            >
              <Search className="h-[19px] w-[19px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={openDrawer}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[var(--ink-primary)] transition-colors hover:bg-[var(--bg-sand)]"
              aria-label={t("cartLabel")}
            >
              <ShoppingBag className="h-[19px] w-[19px] stroke-[1.6]" />
              <span
                dir="ltr"
                className="absolute -top-0.5 end-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--ink-primary)] px-1 text-[10px] font-semibold text-white"
              >
                {totalCount}
              </span>
            </button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-[var(--border-hairline)] bg-[var(--bg-vellum)] px-4 py-3 sm:px-6">
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-[640px] items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2"
            >
              <Search className="h-4 w-4 shrink-0 text-[var(--ink-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full bg-transparent text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                className="rounded-full bg-[var(--ink-primary)] px-3.5 py-1 text-xs font-semibold text-white"
              >
                {t("searchLabel")}
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                aria-label={t("closeMenu")}
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer rendered outside <header> so backdrop-blur on <header> does not trap fixed positioning */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={t("menuLabel")}
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 start-0 z-10 flex h-dvh w-[84%] max-w-xs flex-col border-e border-[#E5DDD2] bg-[#FAF6F0] text-[#1A1A1A] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DDD2] bg-white px-5 py-4">
              <Image
                src="/images/brand/logo.webp"
                alt="Paris Kozmetik"
                width={140}
                height={30}
                className="h-6 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#1A1A1A] transition-colors hover:bg-[#F3ECE2]"
                aria-label={t("closeMenu")}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Quick Mobile Search */}
            <div className="border-b border-[#E5DDD2]/80 bg-[#F3ECE2]/60 px-5 py-3.5">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center gap-2 rounded-full border border-[#E5DDD2] bg-white px-3.5 py-2"
              >
                <Search className="h-4 w-4 shrink-0 text-[#847B72]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full bg-transparent text-xs text-[#1A1A1A] placeholder:text-[#847B72] focus:outline-none"
                />
              </form>
            </div>

            <nav className="flex-1 overflow-y-auto px-5 py-4">
              <div className="flex flex-col divide-y divide-[#E5DDD2]/70">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-[15px] font-semibold text-[#1A1A1A] transition-colors hover:text-[#4D0A23]"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/cart"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between py-3.5 text-[15px] font-semibold text-[#1A1A1A] transition-colors hover:text-[#4D0A23]"
                >
                  <span>{t("cartLabel")}</span>
                  <span
                    dir="ltr"
                    className="rounded-full bg-[#1A1A1A] px-2.5 py-0.5 text-xs font-semibold text-white"
                  >
                    {totalCount}
                  </span>
                </Link>
              </div>
            </nav>

            <div className="space-y-2.5 border-t border-[#E5DDD2] bg-white p-5">
              <a
                href={buildWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1A1A1A] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>
                  {locale === "ar"
                    ? "مراسلة Paris عبر واتساب"
                    : "WhatsApp'tan Paris'e yaz"}
                </span>
              </a>
              <button
                type="button"
                onClick={handleSwitchLocale}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#E5DDD2] bg-[#FAF6F0] px-4 py-2.5 text-xs font-semibold text-[#1A1A1A] transition-colors hover:border-[#1A1A1A]"
              >
                <Globe className="h-4 w-4" />
                <span>{tAnn("switchLang")}</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
