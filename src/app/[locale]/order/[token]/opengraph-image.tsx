import { ImageResponse } from "next/og";
import { createClient } from "@/utils/supabase/server";
import { STORE_CONFIG } from "@/lib/store-config";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OrderOpenGraphImage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  const supabase = await createClient();
  const { data } = await supabase.rpc("get_order_summary_by_token", {
    p_token: token,
  });

  const order = data as {
    order_number?: string;
    items?: Array<{ image_url?: string | null; quantity: number }>;
  } | null;

  const images = (order?.items ?? [])
    .map((i) => i.image_url)
    .filter((u): u is string => Boolean(u))
    .slice(0, 4)
    .map((u) => (u.startsWith("http") ? u : `${STORE_CONFIG.siteUrl}${u}`));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#FAF6F0",
          padding: "48px 56px",
          color: "#1A1A1A",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 34, fontWeight: 700 }}>Paris Kozmetik</div>
          <div style={{ fontSize: 22, color: "#5C544D" }}>
            {order?.order_number ?? (locale === "ar" ? "ملخص الطلب" : "Sipariş Özeti")}
          </div>
        </div>

        <div style={{ display: "flex", gap: 24, justifyContent: "center", alignItems: "center" }}>
          {images.map((src, idx) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={idx}
              src={src}
              alt=""
              width={235}
              height={235}
              style={{
                borderRadius: 18,
                objectFit: "cover",
                border: "2px solid #E5DDD2",
              }}
            />
          ))}
        </div>

        <div style={{ fontSize: 20, color: "#5C544D" }}>
          {locale === "ar"
            ? "ملخص المنتجات • باريس كوزمتيك إسطنبول"
            : "Ürün Sipariş Özeti • Paris Kozmetik İstanbul"}
        </div>
      </div>
    ),
    { ...size }
  );
}
