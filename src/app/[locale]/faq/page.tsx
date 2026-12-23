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
    path: "/faq",
    title: isAr
      ? "الأسئلة الشائعة | باريس كوزمتيك"
      : "Sıkça Sorulan Sorular | Paris Kozmetik",
    description: isAr
      ? "إجابات واضحة حول الطلب عبر واتساب، الدفع بالحوالة البنكية، خيارات الشحن والتوصيل، وسياسة عدم الاسترجاع في باريس كوزمتيك."
      : "WhatsApp siparişi, havale/EFT ödeme, aynı gün ve normal kargo seçenekleri ile iade koşulları hakkında sıkça sorulan sorular.",
  });
}

const FAQS = {
  ar: [
    {
      q: "كيف أطلب من باريس كوزمتيك؟",
      a: "أضيفي المنتجات المطلوبة إلى السلة، ثم أدخلي اسمك ورقم هاتفك وعنوانك في صفحة السلة واضغطي على زر الإرسال عبر واتساب. يتم تجهيز رسالة الطلب تلقائياً مع رابط ملخص بالصور لتأكيدها معنا.",
    },
    {
      q: "ما هي طريقة الدفع؟ وكيف يتأكد طلبي؟",
      a: "طريقة الدفع لدينا هي الحوالة البنكية (Havale / EFT). بعد إرسال الطلب يتم تزويدك بمعلومات الحوالة عبر واتساب، وبعد إتمام الحوالة يتأكد طلبك رسمياً ويبدأ تجهيزه. وفي حال وجود رسوم شحن يتم دفعها عند الاستلام (عند الباب).",
    },
    {
      q: "ما هي خيارات الشحن ومدة التوصيل؟",
      a: "يتوفر خياران: التوصيل في نفس اليوم (يتغير السعر حسب الموقع ويُؤكّد عبر واتساب)، والشحن العادي خلال 3 أيام عمل بسعر يبدأ من 175 ليرة ومجاني للطلبات من 3,500 ليرة فأكثر. وتُدفع رسوم الشحن (إن وُجدت) عند الباب.",
    },
    {
      q: "هل يوجد استرجاع أو استبدال للمنتجات؟",
      a: "لا يوجد استرجاع للمنتجات. نرجو مراجعة تفاصيل المنتج والتواصل معنا عبر واتساب قبل تأكيد الطلب لأي استفسار.",
    },
    {
      q: "أين يقع متجر باريس كوزمتيك ومن تخدمون؟",
      a: "نقع في منطقة الفاتح بإسطنبول: بالقرب من مطعم فلافل على كيف كيفك، أكشمس الدين، شارع أكشمس الدين رقم 41. نخدم عملاءنا الأفراد وصالونات التجميل داخل إسطنبول وعموم تركيا باللغتين العربية والتركية.",
    },
  ],
  tr: [
    {
      q: "Paris Kozmetik'ten nasıl sipariş verilir?",
      a: "Beğendiğiniz ürünleri sepete ekleyin, sepet sayfasında ad soyad, telefon ve adres bilgilerinizi girip WhatsApp ile Gönder butonuna tıklayın. Sipariş mesajınız görselli özet linkiyle birlikte otomatik hazırlanır.",
    },
    {
      q: "Ödeme yöntemi nedir? Siparişim ne zaman kesinleşir?",
      a: "Ödeme yöntemimiz Havale / EFT'dir. Siparişinizi oluşturduktan sonra WhatsApp üzerinden havale bilgileri sizinle paylaşılır. Havale yapıldıktan sonra siparişiniz kesinleşir ve hazırlanmaya başlar. Kargo bedeli varsa teslimat sırasında kapıda ödenir.",
    },
    {
      q: "Kargo seçenekleri, ücreti ve teslimat süresi nedir?",
      a: "İki seçeneğimiz vardır: Aynı gün teslimat (ücreti konuma göre değişiklik gösterir) ve normal kargo (3 iş günü içinde teslim, 175 TL'den başlar ve 3.500 TL ve üzeri siparişlerde ücretsizdir). Kargo bedeli varsa kapıda ödenir.",
    },
    {
      q: "Ürünlerde iade var mı?",
      a: "Ürünlerimizde iade yoktur. Siparişinizi onaylamadan önce ürünle ilgili tüm sorularınızı WhatsApp üzerinden bize sorabilirsiniz.",
    },
    {
      q: "Mağazanız nerede ve kimlere hizmet veriyorsunuz?",
      a: "İstanbul Fatih'te, Akşemsettin Cd. No:41 adresindeyiz (Alakef Kefak Falafel yakını). Bireysel müşterilerimize ve profesyonel kuaförlere İstanbul içi ve Türkiye genelinde Türkçe ve Arapça hizmet veriyoruz.",
    },
  ],
};

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";
  const items = isAr ? FAQS.ar : FAQS.tr;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "الأسئلة الشائعة" : "Sıkça Sorulan Sorular", path: "/faq" },
  ]);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="font-display text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
          {isAr ? "الأسئلة الشائعة" : "Sıkça Sorulan Sorular"}
        </h1>

        <div className="mt-8 space-y-4">
          {items.map((item) => (
            <div
              key={item.q}
              className="rounded-xl border border-[var(--border-hairline)] bg-white p-5"
            >
              <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
                {item.q}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </div>
    </StoreShell>
  );
}
