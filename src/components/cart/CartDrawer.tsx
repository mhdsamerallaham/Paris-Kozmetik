"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useCart } from "./CartProvider";
import type { AppLocale } from "@/i18n/routing";

export function CartDrawer() {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";
  const {
    items,
    totalCount,
    subtotalTry,
    shippingMethod,
    shippingFeeTry,
    totalTry,
    freeShippingRemainingTry,
    hasUnverifiedPrices,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
        onClick={closeDrawer}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isAr ? "سلة التسوق" : "Alışveriş Sepeti"}
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[var(--bg-vellum)] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 stroke-[1.6]" />
            <h2 className="text-sm font-semibold">
              {isAr ? `سلة التسوق (${totalCount})` : `Sepetim (${totalCount})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-[var(--bg-sand)]"
            aria-label={isAr ? "إغلاق" : "Kapat"}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[var(--ink-muted)]/50 stroke-[1.3]" />
              <p className="mt-3 text-sm font-medium text-[var(--ink-primary)]">
                {isAr ? "سلتك فارغة حالياً" : "Sepetiniz şu an boş"}
              </p>
              <p className="mt-1 text-xs text-[var(--ink-secondary)]">
                {isAr
                  ? "تصفحي الأقسام وأضيفي منتجاتك المفضلة."
                  : "Kategorileri inceleyip beğendiğiniz ürünleri ekleyin."}
              </p>
              <Link
                href="/categories"
                onClick={closeDrawer}
                className="mt-5 rounded-md bg-[var(--ink-primary)] px-5 py-2.5 text-xs font-semibold text-white"
              >
                {isAr ? "تصفحي الأقسام" : "Kategorilere Git"}
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const name = isAr ? item.nameAr : item.nameTr;
                return (
                  <li
                    key={item.productId}
                    className="flex gap-3.5 rounded-xl border border-[var(--border-hairline)] bg-white p-3"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeDrawer}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-card-soft)]"
                    >
                      <Image
                        src={item.image}
                        alt={name}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeDrawer}
                          className="line-clamp-2 text-xs font-semibold text-[var(--ink-primary)] hover:underline"
                        >
                          {name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-[var(--ink-muted)] hover:text-red-600"
                          aria-label={isAr ? "حذف" : "Sil"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        {item.priceVerified ? (
                          <span dir="ltr" className="text-xs font-semibold">
                            {(item.priceTry * item.quantity).toLocaleString("tr-TR")} TL
                          </span>
                        ) : (
                          <span className="text-[11px] text-[var(--ink-muted)]">
                            {isAr ? "يُؤكّد السعر عبر واتساب" : "Fiyat WhatsApp'ta teyit edilir"}
                          </span>
                        )}

                        <div className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-vellum)]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="flex h-7 w-7 items-center justify-center hover:text-[var(--ink-primary)]"
                            aria-label={isAr ? "إنقاص" : "Azalt"}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span
                            dir="ltr"
                            className="min-w-6 text-center text-xs font-semibold"
                          >
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            disabled={item.quantity >= item.stock}
                            className="flex h-7 w-7 items-center justify-center disabled:opacity-35"
                            aria-label={isAr ? "زيادة" : "Artır"}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[var(--border-hairline)] bg-white p-5">
            {!hasUnverifiedPrices && (
              <div className="mb-3.5 rounded-lg bg-[var(--bg-sand)]/70 px-3 py-2 text-[11px] text-[var(--ink-secondary)]">
                {freeShippingRemainingTry === 0 ? (
                  <p className="font-semibold text-emerald-800">
                    {isAr
                      ? "مبروك! طلبك مؤهل للشحن العادي المجاني."
                      : "Tebrikler! Normal kargo siparişiniz ücretsiz."}
                  </p>
                ) : (
                  <>
                    <p>
                      {isAr
                        ? `أضيفي ${freeShippingRemainingTry.toLocaleString("tr-TR")} TL للحصول على شحن عادي مجاني (من 3,500 TL)`
                        : `Ücretsiz normal kargo için ${freeShippingRemainingTry.toLocaleString("tr-TR")} TL daha ekleyin (3.500 TL üzeri)`}
                    </p>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white">
                      <div
                        className="h-full rounded-full bg-[#4D0A23] transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.round((subtotalTry / 3500) * 100))}%`,
                        }}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {!hasUnverifiedPrices ? (
              <div className="mb-4 space-y-1.5 text-xs">
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <span>{isAr ? "المجموع الفرعي" : "Ara Toplam"}</span>
                  <span dir="ltr">{subtotalTry.toLocaleString("tr-TR")} TL</span>
                </div>
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <span>
                    {shippingMethod === "same_day"
                      ? isAr
                        ? "توصيل نفس اليوم (إسطنبول الأوروبية)"
                        : "Aynı Gün (İstanbul Avrupa)"
                      : isAr
                        ? "شحن عادي (3 أيام عمل)"
                        : "Normal Kargo (3 iş günü)"}
                  </span>
                  <span>
                    {shippingMethod === "same_day"
                      ? isAr
                        ? "حسب الموقع (عند الباب)"
                        : "Konuma göre (Kapıda)"
                      : shippingFeeTry === 0
                        ? isAr
                          ? "مجاني"
                          : "Ücretsiz"
                        : isAr
                          ? `من ${shippingFeeTry.toLocaleString("tr-TR")} TL (عند الباب)`
                          : `${shippingFeeTry.toLocaleString("tr-TR")} TL+ (Kapıda)`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2 text-sm font-semibold">
                  <span>
                    {isAr ? "المبلغ المطلوب (حوالة)" : "Ödenecek Tutar (Havale)"}
                  </span>
                  <span dir="ltr">{totalTry.toLocaleString("tr-TR")} TL</span>
                </div>
              </div>
            ) : (
              <p className="mb-4 rounded-lg bg-[var(--bg-sand)] px-3 py-2 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {isAr
                  ? "تتضمن السلة منتجات لم يُثبّت سعرها بعد؛ سيتم تأكيد السعر النهائي معك عبر واتساب قبل الشحن."
                  : "Sepette fiyatı henüz onaylanmamış ürünler var; kesin tutar gönderim öncesi WhatsApp'tan teyit edilir."}
              </p>
            )}

            <Link
              href="/cart"
              onClick={closeDrawer}
              className="flex w-full items-center justify-center rounded-md bg-[var(--ink-primary)] py-3 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
            >
              {isAr ? "إتمام الطلب عبر واتساب" : "Sepete Git ve WhatsApp ile Sipariş Ver"}
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
