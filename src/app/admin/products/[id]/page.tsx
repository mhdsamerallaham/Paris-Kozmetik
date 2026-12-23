import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { admin } = await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const [prodRes, catsRes] = await Promise.all([
    supabase
      .from("products")
      .select("*, product_images(url, alt_ar, alt_tr, sort_order, is_cover)")
      .eq("id", id)
      .maybeSingle(),
    supabase
      .from("categories")
      .select("id, name_tr")
      .order("sort_order", { ascending: true }),
  ]);

  const p = prodRes.data;
  if (!p) notFound();

  const imgs = Array.isArray(p.product_images) ? [...p.product_images] : [];
  imgs.sort((a, b) => a.sort_order - b.sort_order);

  return (
    <AdminShell adminEmail={admin.email}>
      <ProductEditorClient
        categories={catsRes.data ?? []}
        initial={{
          id: p.id,
          category_id: p.category_id,
          slug: p.slug,
          name_ar: p.name_ar,
          name_tr: p.name_tr,
          short_description_ar: p.short_description_ar ?? "",
          short_description_tr: p.short_description_tr ?? "",
          description_ar: p.description_ar ?? "",
          description_tr: p.description_tr ?? "",
          usage_ar: p.usage_ar ?? "",
          usage_tr: p.usage_tr ?? "",
          seo_title_ar: p.seo_title_ar ?? "",
          seo_title_tr: p.seo_title_tr ?? "",
          seo_description_ar: p.seo_description_ar ?? "",
          seo_description_tr: p.seo_description_tr ?? "",
          price_try: Number(p.price_try),
          price_verified: Boolean(p.price_verified),
          stock: Number(p.stock),
          is_bestseller: Boolean(p.is_bestseller),
          is_published: Boolean(p.is_published),
          images: imgs.map((i) => ({
            url: i.url,
            alt_ar: i.alt_ar ?? "",
            alt_tr: i.alt_tr ?? "",
            is_cover: Boolean(i.is_cover),
          })),
        }}
      />
    </AdminShell>
  );
}
