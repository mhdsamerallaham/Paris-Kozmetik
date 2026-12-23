import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { CATALOG_CACHE_TAG } from "@/lib/catalog";
import { z } from "zod";
import { createClient } from "@/utils/supabase/server";
import { buildWhatsAppUrl, STORE_CONFIG } from "@/lib/store-config";
import { localizedUrl } from "@/lib/seo";
import { checkRateLimit } from "@/lib/rate-limit";

const OrderRequestSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(40),
  city: z.string().trim().min(2).max(80),
  address: z.string().trim().min(5).max(500),
  customerNote: z.string().trim().max(500).optional().default(""),
  shippingMethod: z.enum(["standard", "same_day"]).optional().default("standard"),
  locale: z.enum(["ar", "tr"]).default("tr"),
  website: z.string().max(200).optional().default(""), // Honeypot field
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1)
    .max(50),
});

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

interface RpcOrderItem {
  name_ar: string;
  name_tr: string;
  unit_price_try: number;
  price_verified: boolean;
  quantity: number;
  line_total_try: number;
}

interface RpcOrderResult {
  order_id: string;
  order_number: string;
  summary_token: string;
  subtotal_try: number;
  shipping_fee_try: number;
  total_try: number;
  has_unverified_prices: boolean;
  items: RpcOrderItem[];
}

export async function POST(request: Request) {
  try {
    // 1. Content-Type & payload size guard
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { error: "UNSUPPORTED_MEDIA_TYPE" },
        { status: 415 }
      );
    }

    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > 32_768) {
      return NextResponse.json({ error: "PAYLOAD_TOO_LARGE" }, { status: 413 });
    }

    // 2. Same-origin check when Origin header is present
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host) {
      try {
        const originHost = new URL(origin).host.toLowerCase();
        if (originHost !== host.toLowerCase()) {
          return NextResponse.json({ error: "FORBIDDEN_ORIGIN" }, { status: 403 });
        }
      } catch {
        return NextResponse.json({ error: "FORBIDDEN_ORIGIN" }, { status: 403 });
      }
    }

    // 3. Sliding-window IP rate limiting (5 orders per 10 minutes)
    const clientIp = getClientIp(request);
    const rate = checkRateLimit({
      key: `orders:${clientIp}`,
      limit: 5,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "RATE_LIMITED" },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json();
    const parsed = OrderRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // 4. Honeypot spam check (humans never fill the hidden `website` input)
    if (parsed.data.website.trim().length > 0) {
      return NextResponse.json({ error: "SPAM_DETECTED" }, { status: 400 });
    }

    const {
      fullName,
      phone,
      city,
      address,
      customerNote,
      shippingMethod,
      locale,
      items,
    } = parsed.data;

    const shippingTag =
      shippingMethod === "same_day"
        ? locale === "ar"
          ? "[توصيل في نفس اليوم - حسب الموقع]"
          : "[Aynı Gün Teslimat - Konuma göre]"
        : locale === "ar"
          ? "[شحن عادي - 3 أيام عمل]"
          : "[Normal Kargo - 3 iş günü]";
    const combinedNote = customerNote
      ? `${shippingTag} ${customerNote}`
      : shippingTag;

    const supabase = await createClient();
    const { data, error } = await supabase.rpc("create_whatsapp_order", {
      p_full_name: fullName,
      p_phone: phone,
      p_city: city,
      p_address: address,
      p_customer_note: combinedNote,
      p_locale: locale,
      p_items: items.map((i) => ({
        product_id: i.productId,
        quantity: i.quantity,
      })),
    });

    if (error || !data) {
      const msg = error?.message ?? "ORDER_CREATION_FAILED";
      const status = msg.includes("INSUFFICIENT_STOCK") ? 409 : 400;
      return NextResponse.json({ error: msg }, { status });
    }

    const order = data as RpcOrderResult;
    const summaryUrl = localizedUrl(locale, `/order/${order.summary_token}`);
    const isAr = locale === "ar";
    const subtotalNum = Number(order.subtotal_try);
    const standardShippingFee =
      subtotalNum >= STORE_CONFIG.shipping.freeThresholdTry
        ? 0
        : STORE_CONFIG.shipping.flatFeeTry;
    const displayTotal =
      shippingMethod === "same_day"
        ? subtotalNum
        : subtotalNum + standardShippingFee;

    const lines: string[] = [];
    if (isAr) {
      lines.push(`مرحباً باريس كوزمتيك، أرغب بتأكيد الطلب التالي:`);
      lines.push(`رقم الطلب: ${order.order_number}`);
      lines.push(
        `طريقة التوصيل: ${
          shippingMethod === "same_day"
            ? "توصيل في نفس اليوم (السعر حسب الموقع)"
            : "شحن عادي (خلال 3 أيام عمل)"
        }`
      );
      lines.push(``);
      lines.push(`المنتجات:`);
      for (const item of order.items) {
        const pricePart = item.price_verified
          ? ` — ${Number(item.line_total_try).toLocaleString("tr-TR")} TL`
          : ` — (السعر عند التأكيد)`;
        lines.push(`• ${item.name_ar} × ${item.quantity}${pricePart}`);
      }
      lines.push(``);
      if (!order.has_unverified_prices) {
        lines.push(
          `المجموع الفرعي: ${subtotalNum.toLocaleString("tr-TR")} TL`
        );
        lines.push(
          `الشحن: ${
            shippingMethod === "same_day"
              ? "يُحدد حسب الموقع (نفس اليوم)"
              : standardShippingFee === 0
                ? "مجاني (طلب من 3,500 TL فأكثر)"
                : `يبدأ من ${standardShippingFee.toLocaleString("tr-TR")} TL`
          }`
        );
        lines.push(
          `الإجمالي: ${displayTotal.toLocaleString("tr-TR")} TL${
            shippingMethod === "same_day" ? " + أجرة التوصيل حسب الموقع" : ""
          }`
        );
        lines.push(``);
      }
      lines.push(`بيانات العميل:`);
      lines.push(`الاسم: ${fullName}`);
      lines.push(`الهاتف: ${phone}`);
      lines.push(`المدينة / العنوان: ${city} - ${address}`);
      if (customerNote) lines.push(`ملاحظة: ${customerNote}`);
      lines.push(``);
      lines.push(`ملخص الطلب بالصور: ${summaryUrl}`);
    } else {
      lines.push(`Merhaba Paris Kozmetik, aşağıdaki siparişi vermek istiyorum:`);
      lines.push(`Sipariş No: ${order.order_number}`);
      lines.push(
        `Teslimat Seçeneği: ${
          shippingMethod === "same_day"
            ? "Aynı Gün Teslimat (Fiyat konuma göre)"
            : "Normal Kargo (3 iş günü içinde)"
        }`
      );
      lines.push(``);
      lines.push(`Ürünler:`);
      for (const item of order.items) {
        const pricePart = item.price_verified
          ? ` — ${Number(item.line_total_try).toLocaleString("tr-TR")} TL`
          : ` — (Fiyat teyit edilecek)`;
        lines.push(`• ${item.name_tr} × ${item.quantity}${pricePart}`);
      }
      lines.push(``);
      if (!order.has_unverified_prices) {
        lines.push(`Ara Toplam: ${subtotalNum.toLocaleString("tr-TR")} TL`);
        lines.push(
          `Kargo: ${
            shippingMethod === "same_day"
              ? "Konuma göre belirlenir (Aynı gün)"
              : standardShippingFee === 0
                ? "Ücretsiz (3.500 TL ve üzeri)"
                : `${standardShippingFee.toLocaleString("tr-TR")} TL'den başlar`
          }`
        );
        lines.push(
          `Genel Toplam: ${displayTotal.toLocaleString("tr-TR")} TL${
            shippingMethod === "same_day" ? " + konuma göre kurye" : ""
          }`
        );
        lines.push(``);
      }
      lines.push(`Müşteri Bilgileri:`);
      lines.push(`Ad Soyad: ${fullName}`);
      lines.push(`Telefon: ${phone}`);
      lines.push(`Şehir / Adres: ${city} - ${address}`);
      if (customerNote) lines.push(`Not: ${customerNote}`);
      lines.push(``);
      lines.push(`Görselli Sipariş Özeti: ${summaryUrl}`);
    }

    const whatsappMessage = lines.join("\n");
    const whatsappUrl = buildWhatsAppUrl(whatsappMessage);

    // Revalidate storefront & admin immediately since stock was deducted on order creation
    revalidateTag(CATALOG_CACHE_TAG, "max");
    revalidatePath("/", "layout");
    revalidatePath("/ar", "layout");
    revalidatePath("/admin", "layout");

    return NextResponse.json({
      orderNumber: order.order_number,
      summaryToken: order.summary_token,
      summaryUrl,
      whatsappUrl,
      whatsappMessage,
    });
  } catch {
    return NextResponse.json({ error: "SERVER_ERROR" }, { status: 500 });
  }
}
