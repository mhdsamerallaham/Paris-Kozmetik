import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { CartPageClient } from "@/components/cart/CartPageClient";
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
    path: "/cart",
    title: isAr ? "سلة التسوق | باريس كوزمتيك" : "Alışveriş Sepeti | Paris Kozmetik",
    description: isAr
      ? "سلة التسوق وإتمام الطلب عبر واتساب لدى باريس كوزمتيك."
      : "Paris Kozmetik alışveriş sepeti ve WhatsApp sipariş ekranı.",
    noindex: true,
  });
}

export default function CartPage() {
  return (
    <StoreShell>
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-14">
        <CartPageClient />
      </div>
    </StoreShell>
  );
}
