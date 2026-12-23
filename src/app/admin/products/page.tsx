import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminProductsClient,
  type AdminProductRow,
} from "@/components/admin/AdminProductsClient";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ stock?: string; bestseller?: string }>;
}) {
  const { admin } = await requireAdmin();
  const { stock, bestseller } = await searchParams;
  const supabase = await createClient();

  const [productsRes, categoriesRes] = await Promise.all([
    supabase
      .from("products")
      .select(
        `id, slug, category_id, name_tr, name_ar, price_try,
         stock, is_bestseller, is_published, needs_review, review_note,
         categories(name_ar),
         product_images(url, sort_order, is_cover)`
      )
      .eq("is_archived", false)
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("id, name_ar")
      .order("sort_order", { ascending: true }),
  ]);

  const products: AdminProductRow[] = (productsRes.data ?? []).map((p) => {
    const cat = Array.isArray(p.categories) ? p.categories[0] : p.categories;
    const imgs = Array.isArray(p.product_images) ? [...p.product_images] : [];
    imgs.sort((a, b) =>
      a.is_cover !== b.is_cover
        ? a.is_cover
          ? -1
          : 1
        : a.sort_order - b.sort_order
    );

    return {
      id: p.id,
      slug: p.slug,
      category_id: p.category_id,
      category_name_ar: cat?.name_ar ?? "—",
      name_tr: p.name_tr,
      name_ar: p.name_ar,
      price_try: Number(p.price_try),
      stock: Number(p.stock),
      is_bestseller: Boolean(p.is_bestseller),
      is_published: Boolean(p.is_published),
      needs_review: Boolean(p.needs_review),
      review_note: p.review_note ?? null,
      cover_image: imgs[0]?.url || "/images/brand/logo.webp",
    };
  });

  const initialStockFilter =
    stock === "low" || stock === "out" ? stock : "all";
  const initialBestsellerOnly = bestseller === "true";

  return (
    <AdminShell adminEmail={admin.email}>
      <AdminProductsClient
        initialProducts={products}
        categories={categoriesRes.data ?? []}
        initialStockFilter={initialStockFilter}
        initialBestsellerOnly={initialBestsellerOnly}
      />
    </AdminShell>
  );
}
