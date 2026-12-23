import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { StoreShell } from "@/components/layout/StoreShell";
import { localizedUrl } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

interface OrderSummaryItem {
  product_id: string;
  name_ar: string;
  name_tr: string;
  image_url: string | null;
  unit_price_try: number;
  price_verified: boolean;
  quantity: number;
  line_total_try: number;
}

interface OrderSummaryData {
  order_number: string;
  locale: AppLocale;
  status: string;
  subtotal_try: number;
  shipping_fee_try: number;
  total_try: number;
  has_unverified_prices: boolean;
  created_at: string;
  items: OrderSummaryItem[];
}

async function fetchSummary(token: string): Promise<OrderSummaryData | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_order_summary_by_token", {
    p_token: token,
  });
  if (error || !data) return null;
  return data as OrderSummaryData;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}): Promise<Metadata> {
  const { locale, token } = await params;
  const summary = await fetchSummary(token);
  const isAr = locale === "ar";

  return {
    title: summary
      ? isAr
        ? `ملخص الطلب ${summary.order_number} | باريس كوزمتيك`
        : `Sipariş Özeti ${summary.order_number} | Paris Kozmetik`
      : "Paris Kozmetik",
    description: isAr
      ? "ملخص طلب المنتجات من باريس كوزمتيك."
      : "Paris Kozmetik ürün sipariş özeti.",
    robots: { index: false, follow: false },
    openGraph: summary
      ? {
          title: isAr
            ? `طلب باريس كوزمتيك #${summary.order_number}`
            : `Paris Kozmetik Sipariş #${summary.order_number}`,
          description: isAr
            ? `${summary.items.length} منتج في هذا الطلب`
            : `Bu siparişte ${summary.items.length} kalem ürün`,
          images: [
            localizedUrl(
              isAr ? "ar" : "tr",
              `/order/${token}/opengraph-image`
            ),
          ],
        }
      : undefined,
  };
}

export default async function OrderSummaryPage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  const isAr = locale === "ar";
  const summary = await fetchSummary(token);

  if (!summary) notFound();

  return (
    <StoreShell>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--ink-muted)]">
                {isAr ? "ملخص الطلب" : "Sipariş Özeti"}
              </p>
              <h1 dir="ltr" className="font-display mt-1 text-2xl font-semibold">
                {summary.order_number}
              </h1>
            </div>
            <span className="rounded-full bg-[var(--bg-sand)] px-3.5 py-1 text-xs font-semibold text-[var(--ink-primary)]">
              {summary.status}
            </span>
          </div>

          <ul className="mt-6 divide-y divide-[var(--border-hairline)]/60">
            {summary.items.map((item) => {
              const name = isAr ? item.name_ar : item.name_tr;
              return (
                <li key={item.product_id} className="flex items-center gap-4 py-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-card-soft)]">
                    <Image
                      src={item.image_url || "/images/brand/logo.webp"}
                      alt={name}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[var(--ink-primary)]">
                      {name}
                    </p>
                    <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                      {isAr ? `الكمية: ${item.quantity}` : `Adet: ${item.quantity}`}
                    </p>
                  </div>
                  {item.price_verified && (
                    <span dir="ltr" className="text-sm font-semibold">
                      {Number(item.line_total_try).toLocaleString("tr-TR")} TL
                    </span>
                  )}
                </li>
              );
            })}
          </ul>

          {!summary.has_unverified_prices && (
            <div className="mt-6 space-y-1.5 border-t border-[var(--border-hairline)] pt-5 text-sm">
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>{isAr ? "المجموع الفرعي" : "Ara Toplam"}</span>
                <span dir="ltr">
                  {Number(summary.subtotal_try).toLocaleString("tr-TR")} TL
                </span>
              </div>
              <div className="flex justify-between text-[var(--ink-secondary)]">
                <span>{isAr ? "الشحن" : "Kargo"}</span>
                <span dir="ltr">
                  {Number(summary.shipping_fee_try) === 0
                    ? isAr
                      ? "مجاني"
                      : "Ücretsiz"
                    : `${Number(summary.shipping_fee_try).toLocaleString("tr-TR")} TL`}
                </span>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold">
                <span>{isAr ? "الإجمالي" : "Toplam"}</span>
                <span dir="ltr">
                  {Number(summary.total_try).toLocaleString("tr-TR")} TL
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </StoreShell>
  );
}
