import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { ProductEditorClient } from "@/components/admin/ProductEditorClient";

export default async function NewProductPage() {
  const { admin } = await requireAdmin();
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("id, name_tr")
    .order("sort_order", { ascending: true });

  const cats = categories ?? [];

  return (
    <AdminShell adminEmail={admin.email}>
      <ProductEditorClient
        categories={cats}
        initial={{
          category_id: cats[0]?.id ?? "",
          slug: "",
          name_ar: "",
          name_tr: "",
          short_description_ar: "",
          short_description_tr: "",
          description_ar: "",
          description_tr: "",
          usage_ar: "",
          usage_tr: "",
          seo_title_ar: "",
          seo_title_tr: "",
          seo_description_ar: "",
          seo_description_tr: "",
          price_try: 0,
          price_verified: true,
          stock: 10,
          is_bestseller: false,
          is_published: true,
          images: [],
        }}
      />
    </AdminShell>
  );
}
