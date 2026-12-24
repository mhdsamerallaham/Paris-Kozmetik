import type { Metadata } from "next";
import { StoreShell } from "@/components/layout/StoreShell";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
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
    path: "/shipping-returns",
    title: isAr
      ? "الشحن والتوصيل والدفع وسياسة الاسترجاع | باريس كوزمتيك"
      : "Kargo, Teslimat, Ödeme ve İade Koşulları | Paris Kozmetik",
    description: isAr
      ? "تفاصيل التوصيل في نفس اليوم والشحن العادي خلال 3 أيام عمل (يبدأ من 175 ليرة ومجاني فوق 3,500 ليرة) والدفع بالحوالة البنكية لدى باريس كوزمتيك."
      : "Paris Kozmetik aynı gün teslimat, 3 iş günü normal kargo (175 TL'den başlar, 3.500 TL üzeri ücretsiz), havale ödeme ve iade koşulları.",
  });
}

export default async function ShippingReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    {
      name: isAr ? "الشحن والتوصيل" : "Kargo ve Teslimat",
      path: "/shipping-returns",
    },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="font-display text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
          {isAr ? "الشحن والتوصيل وسياسة الاسترجاع" : "Kargo, Teslimat ve İade Koşulları"}
        </h1>

        <div className="mt-8 space-y-6 rounded-2xl border border-[var(--border-hairline)] bg-white p-6 text-sm leading-relaxed text-[var(--ink-secondary)] sm:p-8">
          {isAr ? (
            <>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  1. التوصيل في نفس اليوم (خاص بإسطنبول الأوروبية فقط)
                </h2>
                <p className="mt-2">
                  نوفر خدمة <strong>التوصيل في نفس اليوم</strong> حصراً داخل{" "}
                  <strong>إسطنبول الأوروبية</strong>، وتختلف تكلفة التوصيل{" "}
                  <strong>حسب موقعك وعنوان التسليم</strong>، ويتم تأكيدها عبر
                  واتساب وتُدفع عند الباب.
                </p>
              </section>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  2. الشحن العادي (خلال 3 أيام عمل)
                </h2>
                <p className="mt-2">
                  • يتم تجهيز وتوصيل الطلبات خلال <strong>3 أيام عمل</strong>.
                  <br />• تبدأ رسوم الشحن العادي من{" "}
                  <strong>175 ليرة تركية</strong>.
                  <br />• <strong>شحن مجاني</strong> للطلبات بقيمة{" "}
                  <strong>3,500 ليرة تركية</strong> فأكثر.
                </p>
              </section>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  طريقة الدفع
                </h2>
                <p className="mt-2">
                  • الدفع يتم عبر <strong>الحوالة البنكية (Havale / EFT)</strong>.
                  <br />• بعد إرسال الطلب، يتم تزويدك بمعلومات الحوالة عبر{" "}
                  <strong>واتساب</strong>.
                  <br />• <strong>يتأكد الطلب رسمياً بعد إتمام الحوالة</strong>.
                  <br />• في حال وجود <strong>رسوم شحن</strong>، يتم دفعها{" "}
                  <strong>عند الباب</strong> أثناء الاستلام.
                </p>
              </section>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  سياسة الاسترجاع
                </h2>
                <p className="mt-2">
                  <strong>لا يوجد استرجاع للمنتجات.</strong> يُرجى التأكد من
                  تفاصيل المنتج والكمية قبل تأكيد الطلب عبر واتساب.
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  1. Aynı Gün Teslimat (Yalnızca İstanbul Avrupa Yakası)
                </h2>
                <p className="mt-2">
                  <strong>Aynı gün teslimat</strong> seçeneğimiz yalnızca{" "}
                  <strong>İstanbul Avrupa Yakası</strong> için geçerlidir.
                  Teslimat ücreti <strong>konumunuza göre değişiklik gösterir</strong>,
                  WhatsApp üzerinden netleştirilir ve kapıda ödenir.
                </p>
              </section>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  2. Normal Kargo (3 İş Günü İçinde)
                </h2>
                <p className="mt-2">
                  • Siparişiniz onaylandıktan sonra{" "}
                  <strong>3 iş günü içinde</strong> teslim edilir.
                  <br />• Normal kargo başlangıç fiyatı{" "}
                  <strong>175 TL&apos;den başlar</strong>.
                  <br />• <strong>3.500 TL ve üzeri</strong> siparişlerde normal
                  kargo <strong>ücretsizdir</strong>.
                </p>
              </section>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  Ödeme Yöntemi
                </h2>
                <p className="mt-2">
                  • Ödeme yöntemimiz <strong>Havale / EFT</strong>&apos;dir.
                  <br />• Sipariş verildikten sonra <strong>WhatsApp</strong>{" "}
                  üzerinden havale bilgileri paylaşılır.
                  <br />• <strong>Havale yapıldıktan sonra siparişiniz kesinleşir.</strong>
                  <br />• <strong>Kargo bedeli varsa kapıda ödenir.</strong>
                </p>
              </section>
              <section>
                <h2 className="text-base font-semibold text-[var(--ink-primary)]">
                  İade Koşulları
                </h2>
                <p className="mt-2">
                  <strong>Ürünlerimizde iade yoktur.</strong> Siparişinizi
                  onaylamadan önce merak ettiğiniz tüm detayları WhatsApp
                  üzerinden ekibimize danışabilirsiniz.
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </StoreShell>
  );
}
