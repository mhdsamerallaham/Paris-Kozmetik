"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { CATALOG_CACHE_TAG } from "@/lib/catalog";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { requireAdmin } from "@/lib/admin-auth";

function revalidateStorefront() {
  revalidateTag(CATALOG_CACHE_TAG, "max");
  revalidatePath("/", "layout");
  revalidatePath("/ar", "layout");
  revalidatePath("/admin", "layout");
}

const QuickUpdateSchema = z.object({
  id: z.string().uuid(),
  price_try: z.number().min(0),
  stock: z.number().int().min(0),
  is_bestseller: z.boolean(),
});

export async function quickUpdateProductAction(
  input: z.infer<typeof QuickUpdateSchema>
) {
  await requireAdmin();
  const parsed = QuickUpdateSchema.safeParse(input);
  if (!parsed.success) return { error: "Geçersiz veri." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({
      price_try: parsed.data.price_try,
      stock: parsed.data.stock,
      price_verified: true,
      is_bestseller: parsed.data.is_bestseller,
    })
    .eq("id", parsed.data.id);

  if (error) return { error: error.message };
  revalidateStorefront();
  return { ok: true };
}

const ProductFormSchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid(),
  slug: z.string().trim().min(2).max(160),
  name_ar: z.string().trim().min(2).max(200),
  name_tr: z.string().trim().min(2).max(200),
  short_description_ar: z.string().trim().max(400).optional().default(""),
  short_description_tr: z.string().trim().max(400).optional().default(""),
  description_ar: z.string().trim().max(4000).optional().default(""),
  description_tr: z.string().trim().max(4000).optional().default(""),
  usage_ar: z.string().trim().max(2000).optional().default(""),
  usage_tr: z.string().trim().max(2000).optional().default(""),
  seo_title_ar: z.string().trim().max(160).optional().default(""),
  seo_title_tr: z.string().trim().max(160).optional().default(""),
  seo_description_ar: z.string().trim().max(320).optional().default(""),
  seo_description_tr: z.string().trim().max(320).optional().default(""),
  price_try: z.number().min(0),
  price_verified: z.boolean().optional().default(true),
  stock: z.number().int().min(0),
  is_bestseller: z.boolean(),
  is_published: z.boolean(),
  images: z
    .array(
      z.object({
        url: z.string().min(1),
        alt_ar: z.string().optional().default(""),
        alt_tr: z.string().optional().default(""),
        is_cover: z.boolean(),
      })
    )
    .optional()
    .default([]),
});

export async function saveProductAction(
  input: z.infer<typeof ProductFormSchema>
) {
  await requireAdmin();
  const parsed = ProductFormSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Lütfen zorunlu alanları doğru doldurun." };
  }

  const supabase = await createClient();
  const { id, images, ...fields } = parsed.data;
  const payload = { ...fields, price_verified: true };

  let productId = id;

  if (id) {
    const { error } = await supabase
      .from("products")
      .update(payload)
      .eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert(payload)
      .select("id")
      .single();
    if (error || !data) return { error: error?.message ?? "Ürün eklenemedi." };
    productId = data.id;
  }

  if (productId && images) {
    await supabase.from("product_images").delete().eq("product_id", productId);
    if (images.length > 0) {
      const hasCover = images.some((i) => i.is_cover);
      const rows = images.map((img, idx) => ({
        product_id: productId,
        url: img.url,
        alt_ar: img.alt_ar || fields.name_ar,
        alt_tr: img.alt_tr || fields.name_tr,
        sort_order: idx,
        is_cover: hasCover ? img.is_cover : idx === 0,
      }));
      const { error: imgErr } = await supabase
        .from("product_images")
        .insert(rows);
      if (imgErr) return { error: imgErr.message };
    }
  }

  revalidateStorefront();
  return { ok: true, id: productId };
}

export async function deleteOrArchiveProductAction(productId: string) {
  await requireAdmin();
  const supabase = await createClient();

  const { count } = await supabase
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("product_id", productId);

  if ((count ?? 0) > 0) {
    const { error } = await supabase
      .from("products")
      .update({ is_archived: true, is_published: false })
      .eq("id", productId);
    if (error) return { error: error.message };
    revalidateStorefront();
    return { ok: true, archived: true };
  }

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", productId);
  if (error) return { error: error.message };
  revalidateStorefront();
  return { ok: true, archived: false };
}

const CategorySchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(2).max(100),
  name_ar: z.string().trim().min(2).max(120),
  name_tr: z.string().trim().min(2).max(120),
  description_ar: z.string().trim().max(400).optional().default(""),
  description_tr: z.string().trim().max(400).optional().default(""),
  icon_name: z.string().trim().default("Sparkles"),
  sort_order: z.number().int().default(0),
  is_active: z.boolean().default(true),
});

export async function saveCategoryAction(
  input: z.infer<typeof CategorySchema>
) {
  await requireAdmin();
  const parsed = CategorySchema.safeParse(input);
  if (!parsed.success) return { error: "Kategori bilgileri geçersiz." };

  const supabase = await createClient();
  const { id, ...fields } = parsed.data;

  if (id) {
    const { error } = await supabase
      .from("categories")
      .update(fields)
      .eq("id", id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("categories").insert(fields);
    if (error) return { error: error.message };
  }

  revalidateStorefront();
  return { ok: true };
}

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: string,
  adminNote?: string
) {
  await requireAdmin();
  const supabase = await createClient();

  const { error } = await supabase.rpc("admin_update_order_status", {
    p_order_id: orderId,
    p_new_status: newStatus,
    p_admin_note: adminNote ?? null,
  });

  if (error) {
    if (error.message.includes("INSUFFICIENT_STOCK_FOR_CONFIRM")) {
      return {
        error:
          "Stok yetersiz olduğu için sipariş onaylanamadı. Önce ürün stoğunu kontrol edin.",
      };
    }
    return { error: error.message };
  }

  revalidateStorefront();
  return { ok: true };
}

const OrderDetailUpdateSchema = z.object({
  orderId: z.string().uuid(),
  customerId: z.string().uuid(),
  status: z.enum([
    "new",
    "confirmed",
    "preparing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(40),
  city: z.string().trim().max(80).optional().default(""),
  address: z.string().trim().max(500).optional().default(""),
  customerNote: z.string().trim().max(500).optional().default(""),
  adminNote: z.string().trim().max(500).optional().default(""),
  shippingFeeTry: z.number().min(0),
  items: z
    .array(
      z.object({
        id: z.string().uuid(),
        quantity: z.number().int().min(1).max(999),
        unit_price_try: z.number().min(0),
      })
    )
    .min(1),
});

export async function updateOrderDetailsAction(
  input: z.infer<typeof OrderDetailUpdateSchema>
) {
  await requireAdmin();
  const parsed = OrderDetailUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Lütfen tüm sipariş bilgilerini geçerli doldurun." };
  }

  const supabase = await createClient();
  const data = parsed.data;

  const { error: custErr } = await supabase
    .from("customers")
    .update({
      full_name: data.fullName,
      phone: data.phone,
      city: data.city || null,
      address: data.address || null,
    })
    .eq("id", data.customerId);

  if (custErr) return { error: custErr.message };

  const { data: existingItems } = await supabase
    .from("order_items")
    .select("id")
    .eq("order_id", data.orderId);

  const keepIds = new Set(data.items.map((i) => i.id));
  const toDelete = (existingItems ?? [])
    .map((i) => i.id)
    .filter((id) => !keepIds.has(id));

  if (toDelete.length > 0) {
    const { error: delErr } = await supabase
      .from("order_items")
      .delete()
      .in("id", toDelete);
    if (delErr) return { error: delErr.message };
  }

  let subtotal = 0;
  for (const item of data.items) {
    const lineTotal = item.unit_price_try * item.quantity;
    subtotal += lineTotal;
    const { error: itemErr } = await supabase
      .from("order_items")
      .update({
        quantity: item.quantity,
        unit_price_try: item.unit_price_try,
        line_total_try: lineTotal,
      })
      .eq("id", item.id);
    if (itemErr) return { error: itemErr.message };
  }

  const total = subtotal + data.shippingFeeTry;

  const { error: orderErr } = await supabase
    .from("orders")
    .update({
      subtotal_try: subtotal,
      shipping_fee_try: data.shippingFeeTry,
      total_try: total,
      customer_note: data.customerNote || null,
      admin_note: data.adminNote || null,
    })
    .eq("id", data.orderId);

  if (orderErr) return { error: orderErr.message };

  const { error: rpcErr } = await supabase.rpc("admin_update_order_status", {
    p_order_id: data.orderId,
    p_new_status: data.status,
    p_admin_note: data.adminNote || null,
  });

  if (rpcErr) {
    if (rpcErr.message.includes("INSUFFICIENT_STOCK_FOR_CONFIRM")) {
      return {
        error:
          "Stok yetersiz olduğu için sipariş onaylanamadı. Önce ürün stoğunu kontrol edin.",
      };
    }
    return { error: rpcErr.message };
  }

  revalidateStorefront();
  return { ok: true };
}
