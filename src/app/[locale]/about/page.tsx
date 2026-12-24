import type { Metadata } from "next";
import { Store, MessageCircle } from "lucide-react";
import { StoreShell } from "@/components/layout/StoreShell";
import { buildWhatsAppUrl, STORE_CONFIG } from "@/lib/store-config";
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
    path: "/about",
    title: isAr ? "من نحن | باريس كوزمتيك" : "Hakkımızda | Paris Kozmetik",
    description: isAr
      ? "تعرفي على باريس كوزمتيك في الفاتح إسطنبول: متجر متخصص بالعطور، المسك والمخمرية، العناية بالبشرة، المكياج، مستلزمات الصالونات والهدايا."
      : "Fatih İstanbul'daki Paris Kozmetik hakkında: parfüm, misk ve mahmariye, cilt bakımı, makyaj, kuaför malzemeleri ve hediyelikler sunan butik mağaza.",
  });
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "من نحن" : "Hakkımızda", path: "/about" },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-secondary)]">
          {isAr ? "باريس كوزمتيك • الفاتح، إسطنبول" : "Paris Kozmetik • Fatih, İstanbul"}
        </p>
        <h1 className="font-display mt-3 text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
          {isAr ? "من نحن" : "Hakkımızda"}
        </h1>

        <div className="mt-8 space-y-5 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {isAr ? (
            <>
              <p>
                <strong>باريس كوزمتيك (Paris Kozmetik)</strong> متجر تجميل وعناية
                وهدايا يقع في منطقة الفاتح بمدينة إسطنبول في تركيا. نخدم عملاءنا
                في إسطنبول وعموم تركيا باللغتين العربية والتركية، سواء عبر زيارة
                المتجر مباشرة أو بالطلب السريع عبر واتساب.
              </p>
              <p>
                <strong>ماذا نبيع؟</strong> نجمع تحت سقف واحد تشكيلة مختارة من
                العطور، المسك والمخمرية، منتجات العناية بالبشرة، المكياج، العدسات
                اللاصقة التجميلية، أجهزة تصفيف الشعر، البخور، الساعات، مستلزمات
                الصالونات والتدريب، صبغات الشعر، بالإضافة إلى باقات الورد والهدايا
                والصمديات ومستلزمات الحفلات.
              </p>
              <p>
                <strong>لمن نقدم خدماتنا؟</strong> نخدم الأفراد الباحثين عن عناية
                يومية وعطور وهدايا جاهزة، كما نخدم أصحاب الصالونات ومتدربي التجميل
                بمستلزمات العمل والتدريب، مع خياري التوصيل في نفس اليوم (خاص بإسطنبول
                الأوروبية حسب الموقع) والشحن العادي خلال 3 أيام عمل (يبدأ من 175 ليرة
                ومجاني للطلبات من 3,500 ليرة فأكثر).
              </p>

              {/* Dedicated Wholesale & Shop Owners Section */}
              <div className="my-6 rounded-2xl border border-[#C9A66B]/60 bg-gradient-to-br from-white via-[#FAF6F0] to-[#F3ECE2] p-6 shadow-xs">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4D0A23] text-white">
                    <Store className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                      قسم خاص للجملة وأصحاب المحلات
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                      نوفر في باريس كوزمتيك <strong>قسماً خاصاً لطلبات الجملة وأصحاب المحلات والصالونات</strong> بأسعار جملة مميزة وتشكيلة واسعة من العطور، المسك، العناية بالبشرة، المكياج، مستلزمات الصالونات والهدايا. للتواصل والاستفسار عن قوائم وأسعار الجملة، راسلنا مباشرة عبر واتساب.
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        "مرحباً باريس كوزمتيك، أود الاستفسار عن قسم الجملة وأسعار أصحاب المحلات."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1A1A1A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>التواصل لقسم الجملة عبر واتساب</span>
                    </a>
                  </div>
                </div>
              </div>
              <p>
                <strong>موقعنا والتواصل:</strong> {STORE_CONFIG.address.ar}. للتواصل
                والطلب عبر واتساب:{" "}
                <span dir="ltr">{STORE_CONFIG.phoneDisplay}</span> أو البريد
                الإلكتروني <span dir="ltr">{STORE_CONFIG.email}</span>.
              </p>
            </>
          ) : (
            <>
              <p>
                <strong>Paris Kozmetik</strong>, İstanbul Fatih&apos;te konumlanan
                iki dilli (Türkçe ve Arapça) bir kozmetik, parfüm, kişisel bakım,
                kuaför malzemeleri ve hediyelik butiğidir. Hem Fatih&apos;teki
                fiziksel mağazamızda hem de WhatsApp sipariş hattımız üzerinden
                İstanbul içi ve Türkiye geneli müşterilerimize hizmet veriyoruz.
              </p>
              <p>
                <strong>Ne satıyoruz?</strong> Parfümler, misk ve mahmariye
                serileri, cilt bakımı, makyaj, renkli lens, saç şekillendirici
                cihazlar, tütsü ve buhur, saatler, profesyonel kuaför ve eğitim
                malzemeleri, saç boyaları ile çiçek buketleri, dekoratif ürünler ve
                hediyelikleri tek çatı altında sunuyoruz.
              </p>
              <p>
                <strong>Kime hizmet veriyoruz?</strong> Günlük bakım ve zarif
                hediye arayan bireysel müşterilerimize ek olarak, profesyonel
                kuaförlere ve güzellik eğitimcilerine/öğrencilerine özel salon ve
                eğitim ekipmanları sağlıyoruz. Siparişler WhatsApp üzerinden
                havale/EFT ile kesinleştirilir; aynı gün teslimat (yalnızca
                İstanbul Avrupa Yakası, konuma göre) ve 3 iş gününde normal kargo
                (175 TL&apos;den başlar, 3.500 TL üzeri ücretsiz; kargo bedeli
                kapıda ödenir) seçenekleri sunulur.
              </p>

              {/* Dedicated Wholesale & Shop Owners Section */}
              <div className="my-6 rounded-2xl border border-[#C9A66B]/60 bg-gradient-to-br from-white via-[#FAF6F0] to-[#F3ECE2] p-6 shadow-xs">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4D0A23] text-white">
                    <Store className="h-5 w-5" />
                  </span>
                  <div className="flex-1">
                    <h2 className="font-display text-xl font-semibold text-[var(--ink-primary)]">
                      Toptan Satış ve Mağaza Sahipleri Bölümü
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                      Paris Kozmetik bünyesinde <strong>toptan alımlar, mağaza sahipleri ve kuaför salonları için özel bölümümüz</strong> bulunmaktadır. Parfüm, misk, cilt bakımı, makyaj, kuaför malzemeleri ve hediyeliklerde toptan fiyat listesi ve özel destek için WhatsApp üzerinden bizimle doğrudan iletişime geçebilirsiniz.
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        "Merhaba Paris Kozmetik, toptan satış ve mağaza sahipleri bölümü hakkında bilgi almak istiyorum."
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#1A1A1A] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#332E2A]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Toptan Satış İçin WhatsApp&apos;tan Yazın</span>
                    </a>
                  </div>
                </div>
              </div>
              <p>
                <strong>Mağaza adresimiz ve iletişim:</strong>{" "}
                {STORE_CONFIG.address.tr}. WhatsApp:{" "}
                <span dir="ltr">{STORE_CONFIG.phoneDisplay}</span> • E-posta:{" "}
                <span dir="ltr">{STORE_CONFIG.email}</span>.
              </p>
            </>
          )}
        </div>
      </div>
    </StoreShell>
  );
}
