"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, CheckCircle2, ArrowLeft, Phone, MapPin } from "lucide-react";
import { updateOrderStatusAction } from "@/app/admin/actions";

export interface AdminOrderRow {
  id: string;
  order_number: string;
  status: string;
  subtotal_try: number;
  shipping_fee_try: number;
  total_try: number;
  stock_deducted: boolean;
  customer_note: string | null;
  admin_note: string | null;
  created_at: string;
  customer: {
    full_name: string;
    phone: string;
    city: string | null;
    address: string | null;
  };
  items: Array<{
    id: string;
    product_name_tr: string;
    product_name_ar: string;
    product_image_url: string | null;
    quantity: number;
    unit_price_try: number;
    line_total_try: number;
  }>;
}

const STATUS_OPTIONS = [
  { value: "new", label: "جديد" },
  { value: "confirmed", label: "مؤكد" },
  { value: "preparing", label: "قيد التجهيز" },
  { value: "shipped", label: "قيد الشحن" },
  { value: "delivered", label: "تم التسليم" },
  { value: "cancelled", label: "ملغي (يعيد المخزون)" },
];

const STATUS_BADGE: Record<string, string> = {
  new: "bg-blue-50 text-blue-800 border-blue-200",
  confirmed: "bg-emerald-50 text-emerald-800 border-emerald-200",
  preparing: "bg-amber-50 text-amber-900 border-amber-200",
  shipped: "bg-indigo-50 text-indigo-800 border-indigo-200",
  delivered: "bg-green-100 text-green-900 border-green-300",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export function AdminOrdersClient({
  initialOrders,
  initialStatusFilter = "all",
}: {
  initialOrders: AdminOrderRow[];
  initialStatusFilter?: string;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const filtered = orders.filter((o) => {
    if (statusFilter === "active") {
      if (!["confirmed", "preparing", "shipped", "delivered"].includes(o.status))
        return false;
    } else if (statusFilter !== "all" && o.status !== statusFilter) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !o.order_number.toLowerCase().includes(q) &&
        !o.customer.full_name.toLowerCase().includes(q) &&
        !o.customer.phone.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  function handleStatusSave(
    order: AdminOrderRow,
    nextStatus: string,
    note: string
  ) {
    setMsg(null);
    startTransition(async () => {
      const res = await updateOrderStatusAction(order.id, nextStatus, note);
      if (res.error) {
        setMsg(`خطأ: ${res.error}`);
      } else {
        const deducted = [
          "confirmed",
          "preparing",
          "shipped",
          "delivered",
        ].includes(nextStatus)
          ? true
          : nextStatus === "cancelled"
            ? false
            : order.stock_deducted;
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  status: nextStatus,
                  admin_note: note,
                  stock_deducted: deducted,
                }
              : o
          )
        );
        setMsg(`تم تحديث حالة الطلب ${order.order_number}.`);
      }
    });
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">
          الطلبات ({filtered.length} / {orders.length})
        </h1>
        <p className="mt-0.5 text-xs text-[#5C544D]">
          تظهر صور وتفاصيل المنتجات مباشرة في القائمة، ويمكنك الدخول لصفحة «التفاصيل والتعديل» لتعديل أي بيانات.
        </p>
      </div>

      {msg && (
        <div className="rounded-lg border border-[#E5DDD2] bg-white px-4 py-2.5 text-xs font-medium">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E5DDD2] bg-white p-3.5 sm:flex sm:flex-wrap sm:gap-3">
        <div className="relative flex-1 min-w-0 sm:min-w-[200px]">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#847B72]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب، اسم العميل أو الهاتف..."
            className="w-full rounded-lg border border-[#E5DDD2] py-2.5 ps-9 pe-3 text-sm sm:py-2 sm:text-xs"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2.5 text-sm sm:w-auto sm:py-2 sm:text-xs"
        >
          <option value="all">جميع الحالات</option>
          <option value="active">الطلبات المؤكدة والمكتملة</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#E5DDD2] bg-white p-10 text-center text-xs text-[#847B72]">
          لا توجد طلبات مطابقة.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              isPending={isPending}
              onSave={handleStatusSave}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function OrderCard({
  order,
  isPending,
  onSave,
}: {
  order: AdminOrderRow;
  isPending: boolean;
  onSave: (order: AdminOrderRow, nextStatus: string, note: string) => void;
}) {
  const [status, setStatus] = useState(order.status);
  const [note, setNote] = useState(order.admin_note ?? "");

  const dateStr = new Date(order.created_at).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const statusLabel =
    STATUS_OPTIONS.find((s) => s.value === order.status)?.label ?? order.status;

  return (
    <div className="rounded-xl border border-[#E5DDD2] bg-white p-4 shadow-xs sm:p-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 border-b border-[#E5DDD2] pb-4 sm:flex-row sm:items-start">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/orders/${order.id}`}
              dir="ltr"
              className="text-sm font-bold text-[#1A1A1A] hover:underline"
            >
              {order.order_number}
            </Link>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                STATUS_BADGE[order.status] ?? "bg-[#F3ECE2] text-[#1A1A1A]"
              }`}
            >
              {statusLabel}
            </span>
            {order.stock_deducted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                <CheckCircle2 className="h-3 w-3" />
                تم خصم المخزون
              </span>
            )}
            <span dir="ltr" className="text-[11px] text-[#847B72]">
              {dateStr}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C544D]">
            <strong className="text-[#1A1A1A]">{order.customer.full_name}</strong>
            <span dir="ltr" className="inline-flex items-center gap-1">
              <Phone className="h-3 w-3" />
              {order.customer.phone}
            </span>
            {(order.customer.city || order.customer.address) && (
              <span className="inline-flex items-center gap-1 text-[11px] text-[#847B72]">
                <MapPin className="h-3 w-3 shrink-0" />
                {order.customer.city}
                {order.customer.address ? ` — ${order.customer.address}` : ""}
              </span>
            )}
          </div>

          {order.customer_note && (
            <p className="rounded-md bg-amber-50 px-2.5 py-1 text-[11px] text-amber-950">
              ملاحظة العميل: {order.customer_note}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2 border-t border-[#E5DDD2]/60 pt-3 sm:items-end sm:border-t-0 sm:pt-0">
          <div className="flex items-baseline justify-between gap-2 sm:flex-col sm:items-end sm:gap-1">
            <p dir="ltr" className="text-lg font-bold text-[#1A1A1A]">
              {order.total_try.toLocaleString("tr-TR")} TL
            </p>
            <p className="text-[11px] text-[#847B72]">
              الفرعي: {order.subtotal_try.toLocaleString("tr-TR")} TL • الشحن:{" "}
              {order.shipping_fee_try === 0
                ? "مجاني"
                : `${order.shipping_fee_try.toLocaleString("tr-TR")} TL`}
            </p>
          </div>
          <Link
            href={`/admin/orders/${order.id}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#1A1A1A] bg-[#FAF6F0] px-3 py-2 text-xs font-semibold text-[#1A1A1A] transition-colors hover:bg-[#1A1A1A] hover:text-white sm:w-auto sm:py-1.5 sm:text-[11px]"
          >
            <span>التفاصيل والتعديل</span>
            <ArrowLeft className="h-3 w-3" />
          </Link>
        </div>
      </div>

      {/* Product Thumbnails & Detailed Line Items */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="flex items-center gap-3 rounded-lg border border-[#E5DDD2]/80 bg-[#FAF6F0]/60 p-2.5"
          >
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#E5DDD2] bg-white">
              <Image
                src={item.product_image_url || "/images/brand/logo.webp"}
                alt={item.product_name_ar}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-[#1A1A1A]">
                {item.product_name_ar}
              </p>
              <p className="truncate text-[10.5px] text-[#5C544D]">
                {item.product_name_tr}
              </p>
              <div className="mt-1 flex items-center justify-between text-[11px]">
                <span className="font-medium text-[#5C544D]">
                  {item.quantity} ×{" "}
                  <span dir="ltr">
                    {item.unit_price_try.toLocaleString("tr-TR")} TL
                  </span>
                </span>
                <span dir="ltr" className="font-bold text-[#1A1A1A]">
                  {item.line_total_try.toLocaleString("tr-TR")} TL
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick status bar */}
      <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E5DDD2]/70 pt-3.5 sm:flex-row sm:flex-wrap sm:items-center">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2.5 text-sm font-medium sm:w-auto sm:py-2 sm:text-xs"
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="ملاحظة إدارية سريعة..."
          className="w-full flex-1 rounded-lg border border-[#E5DDD2] px-3 py-2.5 text-sm sm:min-w-[180px] sm:py-2 sm:text-xs"
        />

        <button
          type="button"
          disabled={isPending}
          onClick={() => onSave(order, status, note)}
          className="w-full rounded-lg bg-[#1A1A1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#332E2A] disabled:opacity-50 sm:w-auto sm:py-2"
        >
          تحديث الحالة
        </button>
      </div>
    </div>
  );
}
