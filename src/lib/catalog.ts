import { createClient } from "@/utils/supabase/server";

export interface CategoryRecord {
  id: string;
  slug: string;
  name_ar: string;
  name_tr: string;
  description_ar: string | null;
  description_tr: string | null;
  icon_name: string;
  sort_order: number;
  product_count?: number;
}

export interface ProductImageRecord {
  id: string;
  url: string;
  alt_ar: string | null;
  alt_tr: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface ProductRecord {
  id: string;
  category_id: string;
  slug: string;
  name_ar: string;
  name_tr: string;
  short_description_ar: string | null;
  short_description_tr: string | null;
  description_ar: string | null;
  description_tr: string | null;
  usage_ar: string | null;
  usage_tr: string | null;
  seo_title_ar: string | null;
  seo_title_tr: string | null;
  seo_description_ar: string | null;
  seo_description_tr: string | null;
  price_try: number;
  price_verified: boolean;
  stock: number;
  is_bestseller: boolean;
  category?: {
    slug: string;
    name_ar: string;
    name_tr: string;
  };
  images: ProductImageRecord[];
  cover_image: string;
}

export type SortOption = "featured" | "newest" | "price_asc" | "price_desc";

export function normalizeSearchText(input: string): string {
  return input
    .toLocaleLowerCase("tr-TR")
    .replace(/[\u064B-\u065F\u0670]/g, "") // Arabic diacritics
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .trim();
}

function mapProductRow(row: Record<string, unknown>): ProductRecord {
  const rawImages = Array.isArray(row.product_images)
    ? (row.product_images as ProductImageRecord[])
    : [];
  const sortedImages = [...rawImages].sort((a, b) => {
    if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
    return a.sort_order - b.sort_order;
  });

  const catObj = Array.isArray(row.categories)
    ? (row.categories[0] as ProductRecord["category"])
    : (row.categories as ProductRecord["category"] | undefined);

  return {
    id: String(row.id),
    category_id: String(row.category_id),
    slug: String(row.slug),
    name_ar: String(row.name_ar),
    name_tr: String(row.name_tr),
    short_description_ar: (row.short_description_ar as string) ?? null,
    short_description_tr: (row.short_description_tr as string) ?? null,
    description_ar: (row.description_ar as string) ?? null,
    description_tr: (row.description_tr as string) ?? null,
    usage_ar: (row.usage_ar as string) ?? null,
    usage_tr: (row.usage_tr as string) ?? null,
    seo_title_ar: (row.seo_title_ar as string) ?? null,
    seo_title_tr: (row.seo_title_tr as string) ?? null,
    seo_description_ar: (row.seo_description_ar as string) ?? null,
    seo_description_tr: (row.seo_description_tr as string) ?? null,
    price_try: Number(row.price_try),
    price_verified: Boolean(row.price_verified),
    stock: Number(row.stock),
    is_bestseller: Boolean(row.is_bestseller),
    category: catObj,
    images: sortedImages,
    cover_image: sortedImages[0]?.url || "/images/brand/logo.webp",
  };
}

export async function getCategories(): Promise<CategoryRecord[]> {
  const supabase = await createClient();
  const { data: categories, error } = await supabase
    .from("categories")
    .select("id, slug, name_ar, name_tr, description_ar, description_tr, icon_name, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !categories) return [];

  const { data: productCounts } = await supabase
    .from("products")
    .select("category_id")
    .eq("is_published", true)
    .eq("is_archived", false);

  const countMap = new Map<string, number>();
  for (const row of productCounts ?? []) {
    countMap.set(row.category_id, (countMap.get(row.category_id) ?? 0) + 1);
  }

  return categories.map((cat) => ({
    ...cat,
    product_count: countMap.get(cat.id) ?? 0,
  }));
}

export async function getCategoryBySlug(slug: string): Promise<CategoryRecord | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id, slug, name_ar, name_tr, description_ar, description_tr, icon_name, sort_order")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export async function getProducts(options?: {
  categorySlug?: string;
  search?: string;
  sort?: SortOption;
  bestsellersOnly?: boolean;
  inStockOnly?: boolean;
  limit?: number;
}): Promise<ProductRecord[]> {
  const supabase = await createClient();

  let categoryId: string | null = null;
  if (options?.categorySlug) {
    const cat = await getCategoryBySlug(options.categorySlug);
    if (!cat) return [];
    categoryId = cat.id;
  }

  let query = supabase
    .from("products")
    .select(
      `id, category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr,
       description_ar, description_tr, usage_ar, usage_tr, seo_title_ar, seo_title_tr,
       seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller, created_at,
       categories ( slug, name_ar, name_tr ),
       product_images ( id, url, alt_ar, alt_tr, sort_order, is_cover )`
    )
    .eq("is_published", true)
    .eq("is_archived", false);

  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }
  if (options?.bestsellersOnly) {
    query = query.eq("is_bestseller", true);
  }
  if (options?.inStockOnly) {
    query = query.gt("stock", 0);
  }

  const { data, error } = await query;
  if (error || !data) return [];

  let items = data.map((row) => mapProductRow(row as Record<string, unknown>));

  // Bilingual normalized search (Arabic letter variants + Turkish characters)
  if (options?.search && options.search.trim().length > 0) {
    const q = normalizeSearchText(options.search);
    items = items.filter((p) => {
      const haystack = normalizeSearchText(
        [
          p.name_ar,
          p.name_tr,
          p.short_description_ar ?? "",
          p.short_description_tr ?? "",
          p.category?.name_ar ?? "",
          p.category?.name_tr ?? "",
        ].join(" ")
      );
      return haystack.includes(q);
    });
  }

  // Sort: Out-of-stock (stock === 0) ALWAYS pushed to the very end under every sort option
  const sort = options?.sort ?? "featured";
  items.sort((a, b) => {
    const aOut = a.stock === 0 ? 1 : 0;
    const bOut = b.stock === 0 ? 1 : 0;
    if (aOut !== bOut) return aOut - bOut;

    if (sort === "price_asc") return a.price_try - b.price_try;
    if (sort === "price_desc") return b.price_try - a.price_try;
    if (sort === "featured") {
      if (a.is_bestseller !== b.is_bestseller) return a.is_bestseller ? -1 : 1;
    }
    return a.name_tr.localeCompare(b.name_tr, "tr");
  });

  if (options?.limit && options.limit > 0) {
    return items.slice(0, options.limit);
  }

  return items;
}

export async function getProductBySlug(slug: string): Promise<{
  product: ProductRecord;
  related: ProductRecord[];
} | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(
      `id, category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr,
       description_ar, description_tr, usage_ar, usage_tr, seo_title_ar, seo_title_tr,
       seo_description_ar, seo_description_tr, price_try, price_verified, stock, is_bestseller,
       categories ( slug, name_ar, name_tr ),
       product_images ( id, url, alt_ar, alt_tr, sort_order, is_cover )`
    )
    .eq("slug", slug)
    .eq("is_published", true)
    .eq("is_archived", false)
    .maybeSingle();

  if (error || !data) return null;

  const product = mapProductRow(data as Record<string, unknown>);

  const { data: relatedRows } = await supabase
    .from("products")
    .select(
      `id, category_id, slug, name_ar, name_tr, short_description_ar, short_description_tr,
       price_try, price_verified, stock, is_bestseller,
       categories ( slug, name_ar, name_tr ),
       product_images ( id, url, alt_ar, alt_tr, sort_order, is_cover )`
    )
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .eq("is_published", true)
    .eq("is_archived", false)
    .limit(4);

  const related = (relatedRows ?? [])
    .map((r) => mapProductRow(r as Record<string, unknown>))
    .sort((a, b) => (a.stock === 0 ? 1 : 0) - (b.stock === 0 ? 1 : 0));

  return { product, related };
}
