import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  OrderDetailEditorClient,
  type OrderDetailInitial,
} from "@/components/admin/OrderDetailEditorClient";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { admin } = await requireAdmin();
  const { id } = await params;
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select(
      `id, order_number, customer_id, status, shipping_fee_try, stock_deducted,
       customer_note, admin_note, created_at,
       customers(full_name, phone, city, address),
       order_items(id, product_name_tr, product_name_ar, product_image_url, quantity, unit_price_try)`
    )
    .eq("id", id)
    .maybeSingle();

  if (!order) notFound();

  const c = Array.isArray(order.customers)
    ? order.customers[0]
    : order.customers;
  const items = Array.isArray(order.order_items) ? order.order_items : [];

  const initial: OrderDetailInitial = {
    id: order.id,
    order_number: order.order_number,
    customer_id: order.customer_id,
    status: order.status as OrderDetailInitial["status"],
    shipping_fee_try: Number(order.shipping_fee_try),
    stock_deducted: Boolean(order.stock_deducted),
    customer_note: order.customer_note ?? "",
    admin_note: order.admin_note ?? "",
    created_at: order.created_at,
    customer: {
      full_name: c?.full_name ?? "",
      phone: c?.phone ?? "",
      city: c?.city ?? "",
      address: c?.address ?? "",
    },
    items: items.map((i) => ({
      id: i.id,
      product_name_tr: i.product_name_tr,
      product_name_ar: i.product_name_ar,
      product_image_url: i.product_image_url ?? null,
      quantity: Number(i.quantity),
      unit_price_try: Number(i.unit_price_try),
    })),
  };

  return (
    <AdminShell adminEmail={admin.email}>
      <OrderDetailEditorClient initial={initial} />
    </AdminShell>
  );
}
