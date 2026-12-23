export interface PreviewProduct {
  id: string;
  slug: string;
  categorySlug: string;
  image: string;
  name: { ar: string; tr: string };
  shortDescription: { ar: string; tr: string };
  priceTry: number | null;
  priceVerified: boolean;
  stock: number;
}

export const FEATURED_CATEGORIES = [
  { slug: "perfumes", key: "perfumes", icon: "Sparkles" },
  { slug: "musk", key: "musk", icon: "Droplets" },
  { slug: "skincare", key: "skincare", icon: "Sun" },
  { slug: "cosmetics", key: "cosmetics", icon: "Heart" },
  { slug: "lenses", key: "lenses", icon: "Eye" },
  { slug: "electronics", key: "electronics", icon: "Wand2" },
  { slug: "bouquets", key: "bouquets", icon: "Flower2" },
] as const;

export const BEST_SELLER_PREVIEW: PreviewProduct[] = [
  {
    id: "yara-edp",
    slug: "yara-eau-de-parfum-100ml",
    categorySlug: "perfumes",
    image: "/images/products/perfumes/93b5d7da.webp",
    name: {
      ar: "عطر يارا أو دو بارفان 100 مل",
      tr: "Yara Eau de Parfum 100 ml",
    },
    shortDescription: {
      ar: "زجاجة أنيقة بحجم 100 مل للاستخدام اليومي والمناسبات",
      tr: "Günlük ve özel anlar için zarif 100 ml şişe",
    },
    priceTry: null,
    priceVerified: false,
    stock: 10,
  },
  {
    id: "musk-body-splash",
    slug: "musk-al-tahara-white-musk-body-splash-250ml",
    categorySlug: "musk",
    image: "/images/products/musk/aaddfb7c.webp",
    name: {
      ar: "سبلاش الجسم مسك الطهارة الأبيض 250 مل",
      tr: "Musk Al-Tahara Beyaz Misk Vücut Spreyi 250 ml",
    },
    shortDescription: {
      ar: "معطر جسم برائحة المسك الأبيض المنعشة بحجم 250 مل",
      tr: "Ferah beyaz misk kokulu 250 ml vücut spreyi",
    },
    priceTry: null,
    priceVerified: false,
    stock: 10,
  },
  {
    id: "celimax-retinal",
    slug: "celimax-retinal-shot-tightening-booster-15ml",
    categorySlug: "skincare",
    image: "/images/products/skincare/022412a8.webp",
    name: {
      ar: "سيروم سيليماكس ريتينال شوت 15 مل",
      tr: "celimax Retinal Shot Tightening Booster 15 ml",
    },
    shortDescription: {
      ar: "بتركيبة ريتينال 0.1% وبانثينول 1% وماتريكسيل 3%",
      tr: "%0.1 Retinal, %1 Pantenol ve %3 Matrixyl 3000",
    },
    priceTry: null,
    priceVerified: false,
    stock: 10,
  },
  {
    id: "gissah-edp",
    slug: "gissah-eau-de-parfum",
    categorySlug: "perfumes",
    image: "/images/products/perfumes/25ad639d.webp",
    name: {
      ar: "عطر قصة أو دو بارفان",
      tr: "Gissah Eau de Parfum",
    },
    shortDescription: {
      ar: "عطر شرقي فاخر بحضور دافئ وزجاجة ذهبية مميزة",
      tr: "Sıcak notalar ve altın detaylı şişesiyle seçkin parfüm",
    },
    priceTry: null,
    priceVerified: false,
    stock: 10,
  },
  {
    id: "pink-lily-bouquet",
    slug: "pink-roses-lily-bouquet",
    categorySlug: "bouquets",
    image: "/images/products/bouquets/84662325.webp",
    name: {
      ar: "باقة الورد الوردي والليليوم الفاخرة",
      tr: "Pembe Gül & Lilyum Buketi",
    },
    shortDescription: {
      ar: "تغليف وردي بحواف ذهبية مناسبة للإهداء في كل مناسبة",
      tr: "Altın kenarlı pembe ambalajıyla özel gün buketi",
    },
    priceTry: null,
    priceVerified: false,
    stock: 10,
  },
];
