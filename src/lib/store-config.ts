export const STORE_CONFIG = {
  brandName: {
    tr: "Paris Kozmetik",
    ar: "باريس كوزمتيك",
  },
  phoneDisplay: "+90 530 573 39 94",
  whatsappNumber: "905305733994",
  whatsappBaseUrl: "https://wa.me/905305733994",
  tiktokUrl: "https://www.tiktok.com/@paris.kozmetik",
  tiktokHandle: "@paris.kozmetik",
  email: "parisledyat@gmail.com",
  address: {
    tr: "Akşemsettin, Akşemsettin Cd. No:41, 34080 Fatih / İstanbul (Alakef Kefak Falafel yakını)",
    ar: "بالقرب من مطعم فلافل على كيف كيفك، أكشمس الدين، شارع أكشمس الدين رقم 41، الفاتح / إسطنبول",
  },
  googleMapsEmbedUrl:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3010.227303132235!2d28.93915101185577!3d41.02028277122949!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cabb18261623f5%3A0x21f6adb4739ace91!2sParis%20Kozmetik!5e0!3m2!1str!2str!4v1797969468182!5m2!1str!2str",
  googleMapsDirectUrl:
    "https://www.google.com/maps/search/?api=1&query=Paris+Kozmetik,+Ak%C5%9Femsettin+Cd.+No:41,+Fatih,+%C4%B0stanbul",
  shipping: {
    freeThresholdTry: 3500,
    flatFeeTry: 175,
    deliveryBusinessDays: 3,
    sameDayAvailable: true,
    returnsAccepted: false,
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://pariskozmetik.com",
} as const;

export function buildWhatsAppUrl(message?: string) {
  if (!message) return STORE_CONFIG.whatsappBaseUrl;
  return `${STORE_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}
