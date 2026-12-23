import Link from "next/link";
import Image from "next/image";
import {
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  PackageX,
  Users,
  Package,
  Star,
  Calculator,
  ArrowUpLeft,
} from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { createClient } from "@/utils/supabase/server";
import { AdminShell } from "@/components/admin/AdminShell";

const STATUS_LABEL: Record<string, string> = {
  new: "جديد",
  confirmed: "مؤكد",
  preparing: "قيد التجهيز",
  shipped: "قيد الشحن",
  delivered: "تم التسليم",
  cancelled: "ملغي",
};

export default async function AdminDashboardPage() {
  const { admin } = await requireAdmin();
  const supabase = await createClient();

  const [ordersRes, productsRes, customersRes] = await Promise.all([
    supabase
      .from("orders")
      .select(
        `id, order_number, status, total_try, created_at,
         customers(full_name, phone),
         order_items(id, product_name_ar, product_name_tr, product_image_url, quantity)`
      )
      .order("created_at", { ascending: false })
      .limit(100),
    supabase
      .from("products")
      .select(
        `id, name_ar, name_tr, stock, price_try, is_bestseller, is_archived,
         product_images(url, is_cover, sort_order)`
      )
      .eq("is_archived", false),
    supabase
      .from("customers")
      .select("id", { count: "exact", head: true }),
  ]);

  const orders = ordersRes.data ?? [];
  const products = productsRes.data ?? [];
  const customersCount = customersRes.count ?? 0;

  const newOrdersCount = orders.filter((o) => o.status === "new").length;
  const activeOrders = orders.filter((o) =>
    ["confirmed", "preparing", "shipped", "delivered"].includes(o.status)
  );
  const confirmedSales = activeOrders.reduce(
    (sum, o) => sum + Number(o.total_try),
    0
  );
  const avgOrderValue =
    activeOrders.length > 0
      ? Math.round(confirmedSales / activeOrders.length)
      : 0;

  const lowStockProducts = products.filter((p) => p.stock > 0 && p.stock <= 3);
  const outOfStockProducts = products.filter((p) => p.stock === 0);
  const bestsellersCount = products.filter((p) => p.is_bestseller).length;
  const totalStockUnits = products.reduce((sum, p) => sum + Number(p.stock), 0);

  const kpis = [
    {
      title: "الطلبات الجديدة",
      value: String(newOrdersCount),
      sub: "بانتظار التأكيد",
      href: "/admin/orders?status=new",
      icon: ShoppingCart,
      accent: newOrdersCount > 0 ? "text-blue-700" : "text-[#5C544D]",
    },
    {
      title: "المبيعات المؤكدة",
      value: `${confirmedSales.toLocaleString("tr-TR")} TL`,
      sub: `${activeOrders.length} طلب مؤكد`,
      href: "/admin/orders?status=active",
      icon: TrendingUp,
      accent: "text-emerald-700",
    },
    {
      title: "مخزون منخفض (≤3)",
      value: String(lowStockProducts.length),
      sub: "منتجات قاربت على النفاد",
      href: "/admin/products?stock=low",
      icon: AlertTriangle,
      accent: "text-amber-700",
    },
    {
      title: "المنتجات النافدة",
      value: String(outOfStockProducts.length),
      sub: "المخزون يساوي 0",
      href: "/admin/products?stock=out",
      icon: PackageX,
      accent: "text-red-700",
    },
    {
      title: "إجمالي الطلبات",
      value: String(orders.length),
      sub: "جميع الطلبات المسجلة",
      href: "/admin/orders",
      icon: Package,
      accent: "text-[#5C544D]",
    },
    {
      title: "متوسط قيمة الطلب",
      value: `${avgOrderValue.toLocaleString("tr-TR")} TL`,
      sub: "متوسط الطلبات المؤكدة",
      href: "/admin/orders?status=active",
      icon: Calculator,
      accent: "text-[#5C544D]",
    },
    {
      title: "العملاء المسجلون",
      value: String(customersCount),
      sub: "عملاء طلبات واتساب",
      href: "/admin/customers",
      icon: Users,
      accent: "text-[#5C544D]",
    },
    {
      title: "الأكثر مبيعاً / إجمالي المخزون",
      value: `${bestsellersCount} / ${totalStockUnits}`,
      sub: `${products.length} منتجاً نشطاً`,
      href: "/admin/products?bestseller=true",
      icon: Star,
      accent: "text-amber-600",
    },
  ];

  const attentionProducts = [...outOfStockProducts, ...lowStockProducts].slice(
    0,
    6
  );

  return (
    <AdminShell adminEmail={admin.email}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-semibold text-[#1A1A1A] sm:text-2xl">
              ملخص المتجر
            </h1>
            <p className="mt-1 text-xs text-[#5C544D]">
              اضغط على أي بطاقة للانتقال مباشرةً إلى قائمة الطلبات أو المنتجات المرتبطة بها.
            </p>
          </div>
          <Link
            href="/admin/products/new"
            className="inline-flex w-full items-center justify-center rounded-lg bg-[#1A1A1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#332E2A] sm:w-auto"
          >
            + إضافة منتج جديد
          </Link>
        </div>

        {/* 8 Clickable KPI Cards */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Link
                key={kpi.title}
                href={kpi.href}
                className="group rounded-xl border border-[#E5DDD2] bg-white p-3.5 transition-all hover:-translate-y-0.5 hover:border-[#1A1A1A] hover:shadow-sm sm:p-5"
              >
                <div className={`flex items-center justify-between gap-1.5 ${kpi.accent}`}>
                  <span className="truncate text-[11px] font-semibold sm:text-xs">{kpi.title}</span>
                  <Icon className="h-4 w-4 shrink-0" />
                </div>
                <div className="mt-2.5 flex items-baseline justify-between gap-1.5 sm:mt-3">
                  <p dir="ltr" className="truncate text-lg font-bold text-[#1A1A1A] sm:text-2xl">
                    {kpi.value}
                  </p>
                  <ArrowUpLeft className="hidden h-4 w-4 shrink-0 text-[#847B72] opacity-0 transition-opacity group-hover:opacity-100 sm:block" />
                </div>
                <p className="mt-1 truncate text-[10.5px] text-[#847B72] sm:text-[11px]">{kpi.sub}</p>
              </Link>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Recent Orders with Product Thumbnails */}
          <div className="rounded-xl border border-[#E5DDD2] bg-white p-5 lg:col-span-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold">أحدث الطلبات</h2>
              <Link
                href="/admin/orders"
                className="text-xs font-medium text-[#5C544D] hover:text-[#1A1A1A]"
              >
                كل الطلبات ←
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#847B72]">
                لا توجد طلبات حتى الآن.
              </p>
            ) : (
              <div className="divide-y divide-[#E5DDD2]/70">
                {orders.slice(0, 6).map((o) => {
                  const cust = Array.isArray(o.customers)
                    ? o.customers[0]
                    : o.customers;
                  const items = Array.isArray(o.order_items)
                    ? o.order_items
                    : [];
                  return (
                    <Link
                      key={o.id}
                      href={`/admin/orders/${o.id}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg px-2 py-3.5 -mx-2 transition-colors hover:bg-[#FAF6F0]/70"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex -space-x-2 space-x-reverse">
                          {items.slice(0, 3).map((item) => (
                            <div
                              key={item.id}
                              className="relative h-10 w-10 overflow-hidden rounded-lg border-2 border-white bg-[#F3ECE2]"
                            >
                              <Image
                                src={
                                  item.product_image_url ||
                                  "/images/brand/logo.webp"
                                }
                                alt={item.product_name_ar}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </div>
                          ))}
                        </div>
                        <div>
                          <p dir="ltr" className="text-xs font-bold text-[#1A1A1A]">
                            {o.order_number}
                          </p>
                          <p className="text-[11px] text-[#5C544D]">
                            {cust?.full_name ?? "—"} • {items.length} منتجات
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="rounded-full bg-[#F3ECE2] px-2.5 py-0.5 text-[10.5px] font-medium">
                          {STATUS_LABEL[o.status] ?? o.status}
                        </span>
                        <span dir="ltr" className="text-xs font-bold">
                          {Number(o.total_try).toLocaleString("tr-TR")} TL
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Low / Out of Stock Quick Attention */}
          <div className="rounded-xl border border-[#E5DDD2] bg-white p-5 lg:col-span-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold">متابعة المخزون</h2>
              <Link
                href="/admin/products?stock=low"
                className="text-xs font-medium text-[#5C544D] hover:text-[#1A1A1A]"
              >
                عرض الكل ←
              </Link>
            </div>

            {attentionProducts.length === 0 ? (
              <p className="py-6 text-center text-xs text-emerald-700">
                مخزون جميع المنتجات في مستوى جيد.
              </p>
            ) : (
              <div className="space-y-2.5">
                {attentionProducts.map((p) => {
                  const imgs = Array.isArray(p.product_images)
                    ? p.product_images
                    : [];
                  const cover = imgs[0]?.url || "/images/brand/logo.webp";
                  return (
                    <Link
                      key={p.id}
                      href={`/admin/products/${p.id}`}
                      className="flex items-center justify-between gap-2.5 rounded-lg border border-[#E5DDD2]/70 p-2 hover:border-[#1A1A1A]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-md bg-[#F3ECE2]">
                          <Image
                            src={cover}
                            alt={p.name_ar}
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        </div>
                        <span className="truncate text-xs font-medium">
                          {p.name_ar}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.stock === 0
                            ? "bg-red-100 text-red-700"
                            : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {p.stock === 0 ? "نفد" : `${p.stock} متبقي`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
