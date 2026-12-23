import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  AdminOrdersClient,
  type AdminOrderRow,
} from "@/components/admin/AdminOrdersClient";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { admin } = await requireAdmin();
  const { status } = await searchParams;
  const supabase = await createClient();

  const { data } = await supabase
    .from("orders")
    .select(
      `id, order_number, status, subtotal_try, shipping_fee_try, total_try,
       stock_deducted, customer_note, admin_note, created_at,
       customers(full_name, phone, city, address),
       order_items(id, product_name_tr, product_name_ar, product_image_url, quantity, unit_price_try, line_total_try)`
    )
    .order("created_at", { ascending: false })
    .limit(100);

  const orders: AdminOrderRow[] = (data ?? []).map((o) => {
    const c = Array.isArray(o.customers) ? o.customers[0] : o.customers;
    const items = Array.isArray(o.order_items) ? o.order_items : [];
    return {
      id: o.id,
      order_number: o.order_number,
      status: o.status,
      subtotal_try: Number(o.subtotal_try),
      shipping_fee_try: Number(o.shipping_fee_try),
      total_try: Number(o.total_try),
      stock_deducted: Boolean(o.stock_deducted),
      customer_note: o.customer_note ?? null,
      admin_note: o.admin_note ?? null,
      created_at: o.created_at,
      customer: {
        full_name: c?.full_name ?? "—",
        phone: c?.phone ?? "—",
        city: c?.city ?? null,
        address: c?.address ?? null,
      },
      items: items.map((i) => ({
        id: i.id,
        product_name_tr: i.product_name_tr,
        product_name_ar: i.product_name_ar,
        product_image_url: i.product_image_url ?? null,
        quantity: Number(i.quantity),
        unit_price_try: Number(i.unit_price_try),
        line_total_try: Number(i.line_total_try),
      })),
    };
  });

  const validFilters = [
    "all",
    "active",
    "new",
    "confirmed",
    "preparing",
    "shipped",
    "delivered",
    "cancelled",
  ];
  const initialStatusFilter =
    status && validFilters.includes(status) ? status : "all";

  return (
    <AdminShell adminEmail={admin.email}>
      <AdminOrdersClient
        initialOrders={orders}
        initialStatusFilter={initialStatusFilter}
      />
    </AdminShell>
  );
}
