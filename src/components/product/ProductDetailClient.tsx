"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import {
  Plus,
  Minus,
  ShoppingBag,
  MessageCircle,
  Truck,
  Clock,
  Info,
  Check,
  Flame,
  Landmark,
} from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { buildWhatsAppUrl } from "@/lib/store-config";
import { localizedUrl } from "@/lib/seo";
import type { ProductRecord } from "@/lib/catalog";
import type { AppLocale } from "@/i18n/routing";

export function ProductDetailClient({ product }: { product: ProductRecord }) {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";
  const { addItem } = useCart();

  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: "fallback",
            url: product.cover_image,
            alt_ar: product.name_ar,
            alt_tr: product.name_tr,
            sort_order: 0,
            is_cover: true,
          },
        ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const title = isAr ? product.name_ar : product.name_tr;
  const description = isAr ? product.description_ar : product.description_tr;
  const usage = isAr ? product.usage_ar : product.usage_tr;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  // Live urgency countdown timer (15 minutes) for low-stock products
  const INITIAL_SECONDS = 15 * 60;
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);

  useEffect(() => {
    if (!isLowStock) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : INITIAL_SECONDS));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isLowStock, INITIAL_SECONDS]);

  const minsStr = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsStr = String(secondsLeft % 60).padStart(2, "0");

  const productUrl = localizedUrl(locale, `/products/${product.slug}`);
  const askUrl = buildWhatsAppUrl(
    isAr
      ? `مرحباً باريس كوزمتيك، أود الاستفسار عن المنتج:\n${title}\n${productUrl}`
      : `Merhaba Paris Kozmetik, şu ürün hakkında bilgi almak istiyorum:\n${title}\n${productUrl}`
  );
  const restockUrl = buildWhatsAppUrl(
    isAr
      ? `مرحباً باريس كوزمتيك، متى يتوفر هذا المنتج من جديد؟\n${title}\n${productUrl}`
      : `Merhaba Paris Kozmetik, şu ürün ne zaman tekrar stokta olacak?\n${title}\n${productUrl}`
  );

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        nameAr: product.name_ar,
        nameTr: product.name_tr,
        image: product.cover_image,
        priceTry: product.price_try,
        priceVerified: product.price_verified,
        stock: product.stock,
      },
      quantity
    );
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="lg:col-span-6">
        <div className="relative aspect-square overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-card-soft)]">
          <Image
            src={images[activeIndex]?.url || product.cover_image}
            alt={
              (isAr ? images[activeIndex]?.alt_ar : images[activeIndex]?.alt_tr) ||
              title
            }
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className={`object-cover ${isOutOfStock ? "grayscale-[35%]" : ""}`}
          />
          {isOutOfStock && (
            <span className="absolute top-4 start-4 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold tracking-wide text-white shadow-md">
              {isAr ? "نفدت الكمية" : "Tükendi"}
            </span>
          )}
          {isLowStock && (
            <span className="absolute top-4 start-4 inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-md">
              <Flame className="h-3.5 w-3.5" />
              <span>
                {isAr
                  ? `أسرعي! باقي ${product.stock} فقط`
                  : `Yetiş! Son ${product.stock} adet`}
              </span>
            </span>
          )}
        </div>

        {images.length > 1 && (
          <div className="mt-4 flex gap-3 overflow-x-auto">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                  idx === activeIndex
                    ? "border-[var(--ink-primary)]"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image
                  src={img.url}
                  alt={title}
                  fill
                  sizes="80px"
                  className="object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="flex flex-col justify-center lg:col-span-6">
        <h1 className="font-display text-2xl leading-tight font-medium text-[var(--ink-primary)] sm:text-4xl">
          {title}
        </h1>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {product.price_verified ? (
            <span
              dir="ltr"
              className="text-2xl font-semibold text-[var(--ink-primary)]"
            >
              {product.price_try.toLocaleString("tr-TR")} TL
            </span>
          ) : (
            <span className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-sand)] px-3.5 py-1 text-xs font-medium text-[var(--ink-secondary)]">
              {isAr
                ? "السعر يُؤكّد عبر واتساب"
                : "Fiyat WhatsApp üzerinden teyit edilir"}
            </span>
          )}

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              isOutOfStock
                ? "bg-red-600 text-white"
                : isLowStock
                  ? "border border-red-200 bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {isOutOfStock
              ? isAr
                ? "نفدت الكمية"
                : "Tükendi"
              : isLowStock
                ? isAr
                  ? `تبقّى ${product.stock} قطع فقط!`
                  : `Son ${product.stock} adet kaldı!`
                : isAr
                  ? `متوفر في المخزون (${product.stock})`
                  : `Stokta var (${product.stock} adet)`}
          </span>
        </div>

        {/* Low-Stock Urgency Countdown Banner */}
        {isLowStock && (
          <div className="mt-5 rounded-xl border border-red-200 bg-gradient-to-r from-red-50 via-[#FFF5F5] to-amber-50/70 p-4 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
                  <Flame className="h-4 w-4" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      {isAr ? "أسرعي!" : "YETİŞ!"}
                    </span>
                    <p className="text-xs font-bold text-red-800 sm:text-sm">
                      {isAr
                        ? "اطلبي الآن قبل أن ينفد!"
                        : "Şimdi al yoksa biter!"}
                    </p>
                  </div>
                  <p className="mt-1 text-[11.5px] text-red-900/80">
                    {isAr
                      ? `المخزون على وشك النفاد — تبقّى ${product.stock} قطع فقط.`
                      : `Stoklar tükenmek üzere — yalnızca ${product.stock} adet kaldı.`}
                  </p>
                </div>
              </div>

              <div
                dir="ltr"
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3 py-1.5 font-mono text-sm font-bold tabular-nums text-red-700 shadow-2xs"
                aria-label={isAr ? "العداد التنازلي" : "Geri sayım"}
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-red-600" />
                <span>
                  {minsStr}:{secsStr}
                </span>
              </div>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-red-100">
              <div
                className="h-full rounded-full bg-red-600 transition-all duration-1000"
                style={{
                  width: `${Math.max(8, Math.round((product.stock / 5) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        {description && (
          <p className="mt-6 text-sm leading-relaxed text-[var(--ink-secondary)]">
            {description}
          </p>
        )}

        {usage && (
          <div className="mt-5 rounded-xl border border-[var(--border-hairline)] bg-white p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--ink-primary)]">
              {isAr ? "طريقة الاستخدام" : "Kullanım Şekli"}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
              {usage}
            </p>
          </div>
        )}

        {/* Quantity & Actions */}
        <div className="mt-8 space-y-3">
          {!isOutOfStock ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-md border border-[var(--border-hairline)] bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-full w-11 items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-sand)]"
                  aria-label={isAr ? "إنقاص الكمية" : "Adet azalt"}
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span
                  dir="ltr"
                  className="min-w-10 text-center text-sm font-semibold"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  disabled={quantity >= product.stock}
                  className="flex h-full w-11 items-center justify-center text-[var(--ink-primary)] hover:bg-[var(--bg-sand)] disabled:opacity-35"
                  aria-label={isAr ? "زيادة الكمية" : "Adet artır"}
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAddToCart}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md bg-[var(--ink-primary)] px-6 text-xs font-semibold uppercase tracking-wider text-white transition-colors hover:bg-[#332E2A]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    <span>{isAr ? "تمت الإضافة للسلة" : "Sepete Eklendi"}</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    <span>{isAr ? "أضيفي إلى السلة" : "Sepete Ekle"}</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <a
              href={restockUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[var(--ink-primary)] px-6 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>{isAr ? "متى يتوفر؟" : "Ne zaman gelecek?"}</span>
            </a>
          )}

          <a
            href={askUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[var(--ink-primary)]/25 bg-white px-6 text-xs font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>
              {isAr ? "مراسلة Paris عبر واتساب" : "WhatsApp'tan Paris'e yaz"}
            </span>
          </a>
        </div>

        {/* Shipping & Policy Info */}
        <div className="mt-8 space-y-2.5 border-t border-[var(--border-hairline)] pt-6 text-xs text-[var(--ink-secondary)]">
          <div className="flex items-start gap-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)] stroke-[1.5]" />
            <span>
              {isAr
                ? "شحن عادي (3 أيام عمل): يبدأ من 175 TL • مجاني للطلبات من 3,500 TL فأكثر"
                : "Normal kargo (3 iş günü): 175 TL'den başlar • 3.500 TL ve üzeri ücretsiz"}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#4D0A23] stroke-[1.5]" />
            <span>
              {isAr
                ? "توصيل في نفس اليوم (خاص بإسطنبول الأوروبية فقط): يتغير السعر حسب الموقع ويُدفع عند الباب"
                : "Aynı gün teslimat (Yalnızca İstanbul Avrupa Yakası): Fiyat konuma göre değişir, kapıda ödenir"}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)] stroke-[1.5]" />
            <span>
              {isAr
                ? "الدفع بالحوالة البنكية عبر واتساب (يتأكد الطلب بعد التحويل) • رسوم الشحن إن وُجدت تُدفع عند الباب"
                : "Ödeme Havale/EFT ile yapılır (bilgiler WhatsApp'tan paylaşılır, havale sonrası sipariş kesinleşir) • Kargo bedeli varsa kapıda ödenir"}
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ink-primary)] stroke-[1.5]" />
            <span>
              {isAr
                ? "لا يوجد استرجاع للمنتجات"
                : "Ürünlerimizde iade yoktur"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
