"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Trash2,
  MessageCircle,
  CheckCircle2,
  Save,
} from "lucide-react";
import { updateOrderDetailsAction } from "@/app/admin/actions";

export interface OrderDetailInitial {
  id: string;
  order_number: string;
  customer_id: string;
  status:
    | "new"
    | "confirmed"
    | "preparing"
    | "shipped"
    | "delivered"
    | "cancelled";
  shipping_fee_try: number;
  stock_deducted: boolean;
  customer_note: string;
  admin_note: string;
  created_at: string;
  customer: {
    full_name: string;
    phone: string;
    city: string;
    address: string;
  };
  items: Array<{
    id: string;
    product_name_tr: string;
    product_name_ar: string;
    product_image_url: string | null;
    quantity: number;
    unit_price_try: number;
  }>;
}

const STATUS_OPTIONS = [
  { value: "new", label: "جديد" },
  { value: "confirmed", label: "مؤكد" },
  { value: "preparing", label: "قيد التجهيز" },
  { value: "shipped", label: "قيد الشحن" },
  { value: "delivered", label: "تم التسليم" },
  { value: "cancelled", label: "ملغي (يعيد المخزون)" },
] as const;

export function OrderDetailEditorClient({
  initial,
}: {
  initial: OrderDetailInitial;
}) {
  const router = useRouter();
  const [status, setStatus] = useState(initial.status);
  const [fullName, setFullName] = useState(initial.customer.full_name);
  const [phone, setPhone] = useState(initial.customer.phone);
  const [city, setCity] = useState(initial.customer.city);
  const [address, setAddress] = useState(initial.customer.address);
  const [shippingFee, setShippingFee] = useState(initial.shipping_fee_try);
  const [customerNote, setCustomerNote] = useState(initial.customer_note);
  const [adminNote, setAdminNote] = useState(initial.admin_note);
  const [items, setItems] = useState(initial.items);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  const subtotal = items.reduce(
    (sum, i) => sum + i.unit_price_try * i.quantity,
    0
  );
  const total = subtotal + shippingFee;

  const cleanPhone = phone.replace(/[^\d]/g, "");
  const customerWaUrl = cleanPhone ? `https://wa.me/${cleanPhone}` : null;

  function updateItem(
    id: string,
    patch: Partial<{ quantity: number; unit_price_try: number }>
  ) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }

  function removeItem(id: string) {
    if (items.length <= 1) {
      setMsg({
        type: "err",
        text: "يجب أن يبقى منتج واحد على الأقل في الطلب. لإلغاء الطلب بالكامل غيّر الحالة إلى ملغي.",
      });
      return;
    }
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    startTransition(async () => {
      const res = await updateOrderDetailsAction({
        orderId: initial.id,
        customerId: initial.customer_id,
        status,
        fullName,
        phone,
        city,
        address,
        customerNote,
        adminNote,
        shippingFeeTry: Number(shippingFee) || 0,
        items: items.map((i) => ({
          id: i.id,
          quantity: Math.max(1, Math.floor(Number(i.quantity) || 1)),
          unit_price_try: Math.max(0, Number(i.unit_price_try) || 0),
        })),
      });

      if (res.error) {
        setMsg({ type: "err", text: res.error });
      } else {
        setMsg({ type: "ok", text: "تم حفظ تعديلات الطلب بنجاح." });
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DDD2] bg-white hover:border-[#1A1A1A]"
          >
            <ArrowRight className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 dir="ltr" className="text-xl font-bold">
                {initial.order_number}
              </h1>
              {initial.stock_deducted && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  تم خصم المخزون
                </span>
              )}
            </div>
            <p className="text-xs text-[#5C544D]">
              تعديل بيانات العميل، كميات المنتجات، الأسعار، الشحن وحالة الطلب
            </p>
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          {customerWaUrl && (
            <a
              href={customerWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 sm:flex-initial"
            >
              <MessageCircle className="h-4 w-4" />
              <span>واتساب</span>
            </a>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#1A1A1A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#332E2A] disabled:opacity-50 sm:flex-initial"
          >
            <Save className="h-4 w-4" />
            <span>{isPending ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
          </button>
        </div>
      </div>

      {msg && (
        <div
          className={`rounded-lg px-4 py-3 text-xs font-medium ${
            msg.type === "ok"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Right in RTL: Items & Totals */}
        <div className="space-y-4 lg:col-span-7">
          <div className="rounded-xl border border-[#E5DDD2] bg-white p-5">
            <h2 className="mb-4 text-sm font-semibold">
              منتجات الطلب ({items.length})
            </h2>

            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center gap-3.5 rounded-xl border border-[#E5DDD2]/80 bg-[#FAF6F0]/50 p-3"
                >
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#E5DDD2] bg-white">
                    <Image
                      src={item.product_image_url || "/images/brand/logo.webp"}
                      alt={item.product_name_ar}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-[160px] flex-1">
                    <p className="text-xs font-semibold text-[#1A1A1A]">
                      {item.product_name_ar}
                    </p>
                    <p className="text-[11px] text-[#5C544D]">
                      {item.product_name_tr}
                    </p>
                  </div>

                  <div className="flex w-full flex-wrap items-end justify-between gap-2 sm:w-auto sm:flex-nowrap">
                    <div>
                      <label className="block text-[10px] text-[#847B72]">
                        الكمية
                      </label>
                      <input
                        type="number"
                        min={1}
                        dir="ltr"
                        value={item.quantity}
                        onChange={(e) =>
                          updateItem(item.id, {
                            quantity: Math.max(1, Number(e.target.value)),
                          })
                        }
                        className="w-16 rounded-md border border-[#E5DDD2] bg-white px-2 py-2 text-sm font-semibold sm:py-1.5 sm:text-xs"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-[#847B72]">
                        سعر الوحدة (TL)
                      </label>
                      <input
                        type="number"
                        min={0}
                        dir="ltr"
                        value={item.unit_price_try}
                        onChange={(e) =>
                          updateItem(item.id, {
                            unit_price_try: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-24 rounded-md border border-[#E5DDD2] bg-white px-2 py-2 text-sm font-semibold sm:py-1.5 sm:text-xs"
                      />
                    </div>

                    <div className="min-w-[72px] text-end">
                      <span className="block text-[10px] text-[#847B72]">
                        الإجمالي
                      </span>
                      <span dir="ltr" className="text-xs font-bold">
                        {(item.unit_price_try * item.quantity).toLocaleString(
                          "tr-TR"
                        )}{" "}
                        TL
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded-md p-2 text-red-700 hover:bg-red-50"
                      aria-label="حذف المنتج من الطلب"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals Breakdown */}
            <div className="mt-5 space-y-2 border-t border-[#E5DDD2] pt-4 text-xs">
              <div className="flex items-center justify-between text-[#5C544D]">
                <span>المجموع الفرعي</span>
                <span dir="ltr" className="font-semibold">
                  {subtotal.toLocaleString("tr-TR")} TL
                </span>
              </div>
              <div className="flex items-center justify-between text-[#5C544D]">
                <span>رسوم الشحن (TL)</span>
                <input
                  type="number"
                  min={0}
                  dir="ltr"
                  value={shippingFee}
                  onChange={(e) =>
                    setShippingFee(Math.max(0, Number(e.target.value)))
                  }
                  className="w-24 rounded-md border border-[#E5DDD2] px-2.5 py-1 text-end text-xs font-semibold text-[#1A1A1A]"
                />
              </div>
              <div className="flex items-center justify-between border-t border-[#E5DDD2] pt-2.5 text-base font-bold text-[#1A1A1A]">
                <span>الإجمالي النهائي</span>
                <span dir="ltr">{total.toLocaleString("tr-TR")} TL</span>
              </div>
            </div>
          </div>
        </div>

        {/* Left in RTL: Status, Customer Info & Notes */}
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-3.5 rounded-xl border border-[#E5DDD2] bg-white p-5">
            <h2 className="text-sm font-semibold">حالة الطلب والملاحظات</h2>
            <div>
              <label className="mb-1 block text-xs font-medium">الحالة</label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as OrderDetailInitial["status"])
                }
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2.5 text-xs font-semibold"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                ملاحظة العميل
              </label>
              <textarea
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                ملاحظة الإدارة
              </label>
              <textarea
                rows={2}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="رقم تتبع الشحنة أو ملاحظة التجهيز..."
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="space-y-3.5 rounded-xl border border-[#E5DDD2] bg-white p-5">
            <h2 className="text-sm font-semibold">بيانات العميل</h2>
            <div>
              <label className="mb-1 block text-xs font-medium">
                الاسم الكامل *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                رقم الهاتف *
              </label>
              <input
                type="tel"
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">المدينة</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                العنوان التفصيلي
              </label>
              <textarea
                rows={3}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
