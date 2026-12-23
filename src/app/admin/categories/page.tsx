import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminCategoriesClient } from "@/components/admin/AdminCategoriesClient";

export default async function AdminCategoriesPage() {
  const { admin } = await requireAdmin();
  const supabase = await createClient();

  const { data } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true });

  const categories = (data ?? []).map((c) => ({
    id: c.id,
    slug: c.slug,
    name_tr: c.name_tr,
    name_ar: c.name_ar,
    description_tr: c.description_tr ?? "",
    description_ar: c.description_ar ?? "",
    icon_name: c.icon_name ?? "Sparkles",
    sort_order: Number(c.sort_order),
    is_active: Boolean(c.is_active),
  }));

  return (
    <AdminShell adminEmail={admin.email}>
      <AdminCategoriesClient initialCategories={categories} />
    </AdminShell>
  );
}
