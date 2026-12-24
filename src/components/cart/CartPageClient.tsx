"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import { useLocale } from "next-intl";
import {
  Plus,
  Minus,
  Trash2,
  MessageCircle,
  Copy,
  Check,
  ExternalLink,
  ShoppingBag,
  Truck,
  Zap,
  Landmark,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useCart } from "./CartProvider";
import type { AppLocale } from "@/i18n/routing";

interface CreatedOrderState {
  orderNumber: string;
  summaryUrl: string;
  whatsappUrl: string;
  whatsappMessage: string;
}

export function CartPageClient() {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";
  const {
    items,
    subtotalTry,
    shippingMethod,
    setShippingMethod,
    shippingFeeTry,
    totalTry,
    freeShippingRemainingTry,
    hasUnverifiedPrices,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot spam field
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderState | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          city,
          address,
          customerNote,
          shippingMethod,
          locale,
          website,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 429 || String(data.error).includes("RATE_LIMITED")) {
          setErrorMsg(
            isAr
              ? "تم إرسال عدة طلبات خلال وقت قصير. يرجى الانتظار قليلاً ثم المحاولة مجدداً."
              : "Kısa sürede çok fazla sipariş denemesi yapıldı. Lütfen biraz bekleyip tekrar deneyin."
          );
        } else if (String(data.error).includes("INSUFFICIENT_STOCK")) {
          setErrorMsg(
            isAr
              ? "أحد المنتجات في السلة تجاوز الكمية المتوفرة في المخزون. يرجى تعديل الكمية."
              : "Sepetinizdeki bir ürünün stoğu yetersiz. Lütfen adedi güncelleyin."
          );
        } else {
          setErrorMsg(
            isAr
              ? "يرجى التأكد من صحة جميع الحقول المطلوبة والمحاولة مجدداً."
              : "Lütfen tüm zorunlu alanları doğru doldurup tekrar deneyin."
          );
        }
        return;
      }

      setCreatedOrder(data);
      clearCart();
      window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch {
      setErrorMsg(
        isAr
          ? "حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مرة أخرى."
          : "Sunucuya bağlanırken bir hata oluştu. Lütfen tekrar deneyin."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy() {
    if (!createdOrder) return;
    await navigator.clipboard.writeText(createdOrder.whatsappMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[var(--border-hairline)] bg-white p-7 sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {isAr ? "تم تسجيل الطلب بنجاح" : "Siparişiniz Kaydedildi"}
        </p>
        <h1 className="font-display mt-2 text-2xl font-medium text-[var(--ink-primary)] sm:text-3xl">
          {isAr ? "الخطوة الأخيرة: إرسال رسالة واتساب" : "Son Adım: WhatsApp Mesajını Gönderin"}
        </h1>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">
          {isAr ? "رقم الطلب:" : "Sipariş Numarası:"}{" "}
          <strong dir="ltr" className="text-[var(--ink-primary)]">
            {createdOrder.orderNumber}
          </strong>
        </p>

        <div className="mt-5 rounded-xl bg-[var(--bg-sand)] p-4 text-xs leading-relaxed text-[var(--ink-primary)]">
          {isAr
            ? "تم تجهيز رسالة الطلب في واتساب. يرجى إرسال الرسالة للحصول على معلومات الحوالة البنكية؛ يتأكد الطلب رسمياً بعد إتمام الحوالة، وتُدفع رسوم الشحن (إن وُجدت) عند الباب."
            : "Sipariş mesajınız WhatsApp için hazırlandı. Mesajı gönderdikten sonra WhatsApp üzerinden havale bilgileri paylaşılacaktır; havale yapıldıktan sonra siparişiniz kesinleşir ve kargo bedeli varsa kapıda ödenir."}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={createdOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[var(--ink-primary)] px-5 py-3 text-xs font-semibold text-white hover:bg-[#332E2A]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>
              {isAr ? "فتح واتساب مرة أخرى" : "WhatsApp'ı Tekrar Aç"}
            </span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-hairline)] bg-white px-5 py-3 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>
              {copied
                ? isAr
                  ? "تم النسخ"
                  : "Kopyalandı"
                : isAr
                  ? "نسخ نص الرسالة"
                  : "Mesajı Kopyala"}
            </span>
          </button>

          <a
            href={createdOrder.summaryUrl}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-hairline)] px-4 py-3 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <span>{isAr ? "عرض ملخص الطلب" : "Sipariş Özetini Gör"}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-[var(--border-hairline)] bg-white p-12 text-center">
        <ShoppingBag className="mx-auto h-10 w-10 text-[var(--ink-muted)]/60 stroke-[1.3]" />
        <h1 className="font-display mt-4 text-2xl font-medium">
          {isAr ? "سلة التسوق فارغة" : "Sepetiniz Boş"}
        </h1>
        <p className="mt-2 text-xs text-[var(--ink-secondary)]">
          {isAr
            ? "لم تقومي بإضافة أي منتج بعد. تصفحي أقسامنا واكتشفي منتجات باريس كوزمتيك."
            : "Henüz sepetinize ürün eklemediniz. Kategorilerimize göz atabilirsiniz."}
        </p>
        <Link
          href="/categories"
          className="mt-6 inline-block rounded-md bg-[var(--ink-primary)] px-6 py-3 text-xs font-semibold text-white"
        >
          {isAr ? "تصفحي جميع المنتجات" : "Tüm Ürünleri İncele"}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Cart Items */}
      <div className="space-y-4 lg:col-span-7">
        <h1 className="font-display text-3xl font-medium text-[var(--ink-primary)]">
          {isAr ? "سلة التسوق" : "Alışveriş Sepeti"}
        </h1>

        <ul className="space-y-3">
          {items.map((item) => {
            const name = isAr ? item.nameAr : item.nameTr;
            return (
              <li
                key={item.productId}
                className="flex gap-4 rounded-xl border border-[var(--border-hairline)] bg-white p-4"
              >
                <Link
                  href={`/products/${item.slug}`}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-[var(--bg-card-soft)]"
                >
                  <Image
                    src={item.image}
                    alt={name}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/products/${item.slug}`}
                      className="text-sm font-semibold text-[var(--ink-primary)] hover:underline"
                    >
                      {name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-[var(--ink-muted)] hover:text-red-600"
                      aria-label={isAr ? "حذف" : "Sil"}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3">
                    {item.priceVerified ? (
                      <span dir="ltr" className="text-sm font-semibold">
                        {(item.priceTry * item.quantity).toLocaleString("tr-TR")} TL
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--ink-muted)]">
                        {isAr ? "السعر عند التأكيد" : "Fiyat WhatsApp'ta teyit edilir"}
                      </span>
                    )}

                    <div className="inline-flex items-center rounded-md border border-[var(--border-hairline)] bg-[var(--bg-vellum)]">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity - 1)
                        }
                        className="flex h-8 w-8 items-center justify-center"
                        aria-label={isAr ? "إنقاص" : "Azalt"}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span dir="ltr" className="min-w-8 text-center text-xs font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.productId, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.stock}
                        className="flex h-8 w-8 items-center justify-center disabled:opacity-35"
                        aria-label={isAr ? "زيادة" : "Artır"}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* WhatsApp Checkout Form */}
      <div className="lg:col-span-5">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[var(--border-hairline)] bg-white p-6 sm:p-7"
        >
          <h2 className="font-display text-2xl font-medium text-[var(--ink-primary)]">
            {isAr ? "الطلب عبر واتساب" : "WhatsApp ile Sipariş"}
          </h2>
          <p className="mt-1.5 text-xs text-[var(--ink-secondary)]">
            {isAr
              ? "لا حاجة لإنشاء حساب أو الدفع أونلاين. أدخلي بياناتك وسيتم تجهيز رسالة واتساب جاهزة للإرسال."
              : "Üyelik veya online ödeme gerekmez. Bilgilerinizi girin, siparişiniz WhatsApp mesajı olarak hazırlansın."}
          </p>

          <div className="mt-5 space-y-3.5">
            {/* Hidden honeypot field for spam bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="fullName"
                className="mb-1 block text-xs font-medium text-[var(--ink-primary)]"
              >
                {isAr ? "الاسم الكامل *" : "Ad Soyad *"}
              </label>
              <input
                id="fullName"
                type="text"
                required
                minLength={2}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-3.5 py-2.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1 block text-xs font-medium text-[var(--ink-primary)]"
              >
                {isAr ? "رقم الهاتف (واتساب) *" : "Telefon Numarası *"}
              </label>
              <input
                id="phone"
                type="tel"
                dir="ltr"
                required
                minLength={7}
                placeholder="+90 5XX XXX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-3.5 py-2.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="city"
                className="mb-1 block text-xs font-medium text-[var(--ink-primary)]"
              >
                {isAr ? "المدينة *" : "Şehir *"}
              </label>
              <input
                id="city"
                type="text"
                required
                minLength={2}
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-3.5 py-2.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="address"
                className="mb-1 block text-xs font-medium text-[var(--ink-primary)]"
              >
                {isAr ? "العنوان التفصيلي *" : "Açık Adres *"}
              </label>
              <textarea
                id="address"
                required
                minLength={5}
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-3.5 py-2.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="note"
                className="mb-1 block text-xs font-medium text-[var(--ink-primary)]"
              >
                {isAr ? "ملاحظات إضافية (اختياري)" : "Sipariş Notu (İsteğe bağlı)"}
              </label>
              <input
                id="note"
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                className="w-full rounded-md border border-[var(--border-hairline)] bg-[var(--bg-vellum)]/50 px-3.5 py-2.5 text-sm focus:border-[var(--ink-primary)] focus:outline-none"
              />
            </div>

            {/* Shipping Option Selector */}
            <div className="pt-1">
              <p className="mb-2 text-xs font-semibold text-[var(--ink-primary)]">
                {isAr ? "اختر طريقة الشحن والتوصيل *" : "Kargo Seçeneği *"}
              </p>
              <div className="space-y-2.5">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                    shippingMethod === "standard"
                      ? "border-[var(--ink-primary)] bg-[var(--bg-vellum)] shadow-xs"
                      : "border-[var(--border-hairline)] bg-white hover:border-[var(--ink-muted)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="shippingMethod"
                    value="standard"
                    checked={shippingMethod === "standard"}
                    onChange={() => setShippingMethod("standard")}
                    className="mt-1 h-4 w-4 accent-[var(--ink-primary)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                        <Truck className="h-3.5 w-3.5 shrink-0" />
                        {isAr ? "شحن عادي (خلال 3 أيام عمل)" : "Normal Kargo (3 İş Günü)"}
                      </span>
                      <span
                        dir="ltr"
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
                          freeShippingRemainingTry === 0 && !hasUnverifiedPrices
                            ? "bg-emerald-50 text-emerald-800"
                            : "bg-[var(--bg-sand)] text-[var(--ink-primary)]"
                        }`}
                      >
                        {freeShippingRemainingTry === 0 && !hasUnverifiedPrices
                          ? isAr
                            ? "مجاني"
                            : "Ücretsiz"
                          : isAr
                            ? "من 175 TL"
                            : "175 TL'den"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      {isAr
                        ? "يبدأ من 175 ليرة • مجاني للطلبات من 3,500 ليرة فأكثر."
                        : "175 TL'den başlar • 3.500 TL ve üzeri siparişlerde ücretsiz."}
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all ${
                    shippingMethod === "same_day"
                      ? "border-[var(--ink-primary)] bg-[var(--bg-vellum)] shadow-xs"
                      : "border-[var(--border-hairline)] bg-white hover:border-[var(--ink-muted)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="shippingMethod"
                    value="same_day"
                    checked={shippingMethod === "same_day"}
                    onChange={() => setShippingMethod("same_day")}
                    className="mt-1 h-4 w-4 accent-[var(--ink-primary)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-primary)]">
                        <Zap className="h-3.5 w-3.5 shrink-0 text-[#4D0A23]" />
                        {isAr
                          ? "توصيل في نفس اليوم (إسطنبول الأوروبية)"
                          : "Aynı Gün Teslimat (İstanbul Avrupa Yakası)"}
                      </span>
                      <span className="shrink-0 rounded-full bg-[#FBEAF1] px-2 py-0.5 text-[10.5px] font-semibold text-[#4D0A23]">
                        {isAr ? "إسطنبول الأوروبية" : "Avrupa Yakası"}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                      {isAr
                        ? "خاص بإسطنبول الأوروبية فقط • تتغير الأجرة حسب الموقع وتُؤكّد عبر واتساب (تُدفع عند الباب)."
                        : "Yalnızca İstanbul Avrupa Yakası içindir • Ücret konuma göre değişir, WhatsApp'ta teyit edilir (kapıda ödenir)."}
                    </p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Totals */}
          <div className="mt-6 border-t border-[var(--border-hairline)] pt-4 text-xs">
            {!hasUnverifiedPrices ? (
              <div className="space-y-1.5">
                <div className="flex justify-between text-[var(--ink-secondary)]">
                  <span>{isAr ? "مجموع المنتجات" : "Ürünler Toplamı"}</span>
                  <span dir="ltr">{subtotalTry.toLocaleString("tr-TR")} TL</span>
                </div>
                <div className="flex justify-between gap-2 text-[var(--ink-secondary)]">
                  <span>
                    {shippingMethod === "same_day"
                      ? isAr
                        ? "توصيل نفس اليوم (إسطنبول الأوروبية)"
                        : "Aynı Gün (İstanbul Avrupa)"
                      : isAr
                        ? "الشحن العادي (3 أيام عمل)"
                        : "Normal Kargo (3 iş günü)"}
                  </span>
                  <span className="text-end">
                    {shippingMethod === "same_day"
                      ? isAr
                        ? "حسب الموقع (يُدفع عند الباب)"
                        : "Konuma göre (Kapıda ödenir)"
                      : shippingFeeTry === 0
                        ? isAr
                          ? "مجاني"
                          : "Ücretsiz"
                        : isAr
                          ? `يبدأ من ${shippingFeeTry.toLocaleString("tr-TR")} TL (عند الباب)`
                          : `${shippingFeeTry.toLocaleString("tr-TR")} TL'den (Kapıda ödenir)`}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[var(--border-hairline)] pt-2 text-sm font-semibold">
                  <span>
                    {isAr
                      ? "المبلغ المطلوب تحويله (حوالة)"
                      : "Havale Edilecek Tutar"}
                  </span>
                  <span dir="ltr">{totalTry.toLocaleString("tr-TR")} TL</span>
                </div>
                {shippingFeeTry > 0 || shippingMethod === "same_day" ? (
                  <p className="text-[11px] text-[var(--ink-muted)]">
                    {isAr
                      ? "لا تُضاف أجرة الشحن إلى مبلغ الحوالة، وتُدفع منفصلة عند الباب."
                      : "Kargo bedeli havale tutarına eklenmez; teslimatta kapıda ödenir."}
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="rounded-lg bg-[var(--bg-sand)] p-3 text-[11px] leading-relaxed text-[var(--ink-secondary)]">
                {isAr
                  ? "الشحن العادي يبدأ من 175 TL ومجاني من 3,500 TL فأكثر، والتوصيل في نفس اليوم خاص بإسطنبول الأوروبية حسب الموقع (تُدفع أجرة الشحن عند الباب)."
                  : "Normal kargo 175 TL'den başlar (3.500 TL ve üzeri ücretsiz); aynı gün teslimat yalnızca İstanbul Avrupa Yakası içindir (kargo bedeli kapıda ödenir)."}
              </p>
            )}
          </div>

          {/* Payment Method Info Box */}
          <div className="mt-5 rounded-xl border border-[#C9A66B]/45 bg-[#FAF6F0] p-3.5 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
            <div className="flex items-center gap-2 font-semibold text-[var(--ink-primary)]">
              <Landmark className="h-4 w-4 shrink-0 text-[#4D0A23]" />
              <span>
                {isAr
                  ? "طريقة الدفع: حوالة بنكية (Havale / EFT)"
                  : "Ödeme Yöntemi: Havale / EFT"}
              </span>
            </div>
            <ul className="mt-2 list-disc space-y-1 ps-4">
              <li>
                {isAr
                  ? "بعد إرسال الطلب يتم تزويدك بمعلومات الحوالة البنكية عبر واتساب."
                  : "Sipariş verildikten sonra WhatsApp üzerinden havale bilgileri paylaşılır."}
              </li>
              <li>
                {isAr
                  ? "يتأكد الطلب رسمياً بعد إتمام الحوالة البنكية."
                  : "Havale yapıldıktan sonra siparişiniz kesinleşir."}
              </li>
              <li>
                {isAr
                  ? "رسوم الشحن (إن وُجدت) تُدفع عند الاستلام (عند الباب)."
                  : "Kargo bedeli varsa teslimatta kapıda ödenir."}
              </li>
            </ul>
          </div>

          {errorMsg && (
            <p className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-[var(--ink-primary)] py-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A] disabled:opacity-50"
          >
            <MessageCircle className="h-4 w-4" />
            <span>
              {submitting
                ? isAr
                  ? "جاري تجهيز الطلب..."
                  : "Sipariş hazırlanıyor..."
                : isAr
                  ? "إرسال الطلب عبر واتساب"
                  : "WhatsApp ile Siparişi Tamamla"}
            </span>
          </button>

          <p className="mt-3 text-center text-[11px] text-[var(--ink-muted)]">
            {isAr
              ? "ملاحظة: لا يوجد استرجاع للمنتجات."
              : "Bilgilendirme: Ürünlerimizde iade yoktur."}
          </p>
        </form>
      </div>
    </div>
  );
}
