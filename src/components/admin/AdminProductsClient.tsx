"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Check,
  Loader2,
  Pencil,
  Trash2,
  Star,
  Plus,
  Search,
} from "lucide-react";
import {
  quickUpdateProductAction,
  deleteOrArchiveProductAction,
} from "@/app/admin/actions";

export interface AdminProductRow {
  id: string;
  slug: string;
  category_id: string;
  category_name_ar: string;
  name_tr: string;
  name_ar: string;
  price_try: number;
  stock: number;
  is_bestseller: boolean;
  is_published: boolean;
  needs_review: boolean;
  review_note: string | null;
  cover_image: string;
}

type SaveState = "idle" | "saving" | "saved" | "error";

export function AdminProductsClient({
  initialProducts,
  categories,
  initialStockFilter = "all",
  initialBestsellerOnly = false,
}: {
  initialProducts: AdminProductRow[];
  categories: Array<{ id: string; name_ar: string }>;
  initialStockFilter?: "all" | "low" | "out";
  initialBestsellerOnly?: boolean;
}) {
  const [rows, setRows] = useState(initialProducts);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "low" | "out">(
    initialStockFilter
  );
  const [onlyBestsellers, setOnlyBestsellers] = useState(initialBestsellerOnly);
  const [saveStates, setSaveStates] = useState<Record<string, SaveState>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const timersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const filtered = rows.filter((r) => {
    if (catFilter !== "all" && r.category_id !== catFilter) return false;
    if (stockFilter === "low" && !(r.stock > 0 && r.stock <= 3)) return false;
    if (stockFilter === "out" && r.stock !== 0) return false;
    if (onlyBestsellers && !r.is_bestseller) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (
        !r.name_ar.toLowerCase().includes(q) &&
        !r.name_tr.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  async function persistRow(row: AdminProductRow) {
    setSaveStates((prev) => ({ ...prev, [row.id]: "saving" }));
    const res = await quickUpdateProductAction({
      id: row.id,
      price_try: Math.max(0, Number(row.price_try) || 0),
      stock: Math.max(0, Math.floor(Number(row.stock) || 0)),
      is_bestseller: row.is_bestseller,
    });
    if (res.error) {
      setSaveStates((prev) => ({ ...prev, [row.id]: "error" }));
      setStatusMsg(`خطأ (${row.name_ar}): ${res.error}`);
    } else {
      setSaveStates((prev) => ({ ...prev, [row.id]: "saved" }));
      setTimeout(() => {
        setSaveStates((prev) =>
          prev[row.id] === "saved" ? { ...prev, [row.id]: "idle" } : prev
        );
      }, 1800);
    }
  }

  function updateAndAutoSave(
    id: string,
    patch: Partial<AdminProductRow>,
    immediate = false
  ) {
    let updatedRow: AdminProductRow | null = null;
    setRows((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        updatedRow = { ...r, ...patch };
        return updatedRow;
      })
    );

    if (timersRef.current[id]) {
      clearTimeout(timersRef.current[id]);
    }

    const delay = immediate ? 0 : 450;
    timersRef.current[id] = setTimeout(() => {
      if (updatedRow) {
        void persistRow(updatedRow);
      }
    }, delay);
  }

  async function handleDelete(row: AdminProductRow) {
    if (
      !window.confirm(
        `هل تريد حذف «${row.name_ar}»؟ (إذا كان مرتبطاً بطلبات سابقة سيتم أرشفته تلقائياً.)`
      )
    ) {
      return;
    }
    const res = await deleteOrArchiveProductAction(row.id);
    if (res.error) {
      setStatusMsg(`خطأ: ${res.error}`);
    } else {
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setStatusMsg(
        res.archived
          ? `تمت أرشفة «${row.name_ar}» لارتباطه بطلبات سابقة.`
          : `تم حذف «${row.name_ar}».`
      );
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-semibold sm:text-2xl">
            المنتجات ({filtered.length} / {rows.length})
          </h1>
          <p className="mt-0.5 text-xs text-[#5C544D]">
            تُحفظ تعديلات السعر والمخزون والأكثر مبيعاً تلقائياً فور تغييرها.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1A1A1A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#332E2A] sm:w-auto"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>منتج جديد</span>
        </Link>
      </div>

      {statusMsg && (
        <div className="rounded-lg border border-[#E5DDD2] bg-white px-4 py-2.5 text-xs font-medium text-[#1A1A1A]">
          {statusMsg}
        </div>
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E5DDD2] bg-white p-3.5 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center lg:gap-3">
        <div className="relative sm:col-span-2 lg:flex-1 lg:min-w-[200px]">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#847B72]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن منتج (بالعربية أو التركية)..."
            className="w-full rounded-lg border border-[#E5DDD2] bg-[#FAF6F0]/50 py-2.5 ps-9 pe-3 text-sm sm:py-2 sm:text-xs focus:border-[#1A1A1A] focus:outline-none"
          />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className="w-full rounded-lg border border-[#E5DDD2] bg-white px-3 py-2.5 text-sm sm:py-2 sm:text-xs lg:w-auto"
        >
          <option value="all">جميع الأقسام</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_ar}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) =>
            setStockFilter(e.target.value as "all" | "low" | "out")
          }
          className="w-full rounded-lg border border-[#E5DDD2] bg-white px-3 py-2.5 text-sm sm:py-2 sm:text-xs lg:w-auto"
        >
          <option value="all">كل حالات المخزون</option>
          <option value="low">مخزون منخفض (1–3)</option>
          <option value="out">نفدت الكمية (0)</option>
        </select>

        <label className="inline-flex cursor-pointer items-center gap-2 py-1 text-xs font-medium">
          <input
            type="checkbox"
            checked={onlyBestsellers}
            onChange={(e) => setOnlyBestsellers(e.target.checked)}
            className="h-4 w-4 rounded accent-[#1A1A1A]"
          />
          <span>الأكثر مبيعاً فقط</span>
        </label>
      </div>

      {/* Mobile Cards View */}
      <div className="space-y-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[#E5DDD2] bg-white p-8 text-center text-xs text-[#847B72]">
            لا توجد منتجات مطابقة لهذا الفلتر.
          </div>
        ) : (
          filtered.map((row) => {
            const state = saveStates[row.id] ?? "idle";
            return (
              <div
                key={row.id}
                className="rounded-xl border border-[#E5DDD2] bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-start gap-3">
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#F3ECE2]">
                    <Image
                      src={row.cover_image}
                      alt={row.name_ar}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="line-clamp-2 text-xs font-bold text-[#1A1A1A]">
                        {row.name_ar}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          updateAndAutoSave(
                            row.id,
                            { is_bestseller: !row.is_bestseller },
                            true
                          )
                        }
                        className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                          row.is_bestseller
                            ? "bg-amber-100 text-amber-600"
                            : "bg-[#FAF6F0] text-[#847B72]"
                        }`}
                        aria-label="الأكثر مبيعاً"
                      >
                        <Star
                          className={`h-4 w-4 ${row.is_bestseller ? "fill-amber-500" : ""}`}
                        />
                      </button>
                    </div>
                    <p className="truncate text-[11px] text-[#5C544D]">
                      {row.name_tr}
                    </p>
                    <span className="mt-1 inline-block rounded bg-[#F3ECE2] px-2 py-0.5 text-[10px] font-medium text-[#5C544D]">
                      {row.category_name_ar}
                    </span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-[#E5DDD2]/70 pt-3">
                  <div>
                    <label className="mb-1 block text-[10.5px] font-medium text-[#5C544D]">
                      السعر (TL)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      dir="ltr"
                      value={row.price_try}
                      onChange={(e) =>
                        updateAndAutoSave(row.id, {
                          price_try: Number(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-[#E5DDD2] bg-[#FAF6F0]/40 px-3 py-2 text-sm font-semibold focus:border-[#1A1A1A] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[10.5px] font-medium text-[#5C544D]">
                      المخزون
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      dir="ltr"
                      value={row.stock}
                      onChange={(e) =>
                        updateAndAutoSave(row.id, {
                          stock: Number(e.target.value),
                        })
                      }
                      className={`w-full rounded-lg border px-3 py-2 text-sm font-semibold focus:border-[#1A1A1A] focus:outline-none ${
                        row.stock === 0
                          ? "border-red-300 bg-red-50 text-red-700"
                          : row.stock <= 3
                            ? "border-amber-300 bg-amber-50 text-amber-900"
                            : "border-[#E5DDD2] bg-[#FAF6F0]/40"
                      }`}
                    />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E5DDD2]/70 pt-2.5">
                  <div className="text-[11px]">
                    {state === "saving" && (
                      <span className="inline-flex items-center gap-1 text-[#5C544D]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        جاري الحفظ
                      </span>
                    )}
                    {state === "saved" && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                        <Check className="h-3 w-3" />
                        تم الحفظ
                      </span>
                    )}
                    {state === "error" && (
                      <span className="font-medium text-red-700">خطأ في الحفظ</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/products/${row.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD2] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold text-[#1A1A1A]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>تعديل</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(row)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5DDD2] text-red-700 hover:bg-red-50"
                      aria-label="حذف أو أرشفة"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Products Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5DDD2] bg-white md:block">
        <table className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-[#E5DDD2] bg-[#FAF6F0] text-[#5C544D]">
              <th className="p-3 text-start font-semibold">المنتج</th>
              <th className="p-3 text-start font-semibold">السعر (TL)</th>
              <th className="p-3 text-start font-semibold">المخزون</th>
              <th className="p-3 text-center font-semibold">الأكثر مبيعاً</th>
              <th className="p-3 text-center font-semibold">الحفظ</th>
              <th className="p-3 text-end font-semibold">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5DDD2]/70">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#847B72]">
                  لا توجد منتجات مطابقة لهذا الفلتر.
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const state = saveStates[row.id] ?? "idle";
                return (
                  <tr key={row.id} className="hover:bg-[#FAF6F0]/40">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#F3ECE2]">
                          <Image
                            src={row.cover_image}
                            alt={row.name_ar}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-[180px]">
                          <p className="font-semibold text-[#1A1A1A]">
                            {row.name_ar}
                          </p>
                          <p className="text-[11px] text-[#5C544D]">
                            {row.name_tr}
                          </p>
                          <span className="mt-1 inline-block rounded bg-[#F3ECE2] px-1.5 py-0.5 text-[10px] text-[#5C544D]">
                            {row.category_name_ar}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="p-3">
                      <input
                        type="number"
                        min={0}
                        step="1"
                        dir="ltr"
                        value={row.price_try}
                        onChange={(e) =>
                          updateAndAutoSave(row.id, {
                            price_try: Number(e.target.value),
                          })
                        }
                        className="w-24 rounded-md border border-[#E5DDD2] px-2.5 py-1.5 text-xs font-semibold focus:border-[#1A1A1A] focus:outline-none"
                      />
                    </td>

                    <td className="p-3">
                      <input
                        type="number"
                        min={0}
                        step="1"
                        dir="ltr"
                        value={row.stock}
                        onChange={(e) =>
                          updateAndAutoSave(row.id, {
                            stock: Number(e.target.value),
                          })
                        }
                        className={`w-20 rounded-md border px-2.5 py-1.5 text-xs font-semibold focus:border-[#1A1A1A] focus:outline-none ${
                          row.stock === 0
                            ? "border-red-300 bg-red-50 text-red-700"
                            : row.stock <= 3
                              ? "border-amber-300 bg-amber-50 text-amber-900"
                              : "border-[#E5DDD2]"
                        }`}
                      />
                    </td>

                    <td className="p-3 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          updateAndAutoSave(
                            row.id,
                            { is_bestseller: !row.is_bestseller },
                            true
                          )
                        }
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                          row.is_bestseller
                            ? "bg-amber-100 text-amber-600"
                            : "text-[#847B72] hover:bg-[#F3ECE2]"
                        }`}
                        aria-label="الأكثر مبيعاً"
                      >
                        <Star
                          className={`h-4 w-4 ${row.is_bestseller ? "fill-amber-500" : ""}`}
                        />
                      </button>
                    </td>

                    <td className="p-3 text-center">
                      {state === "saving" && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-[#5C544D]">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          جاري الحفظ
                        </span>
                      )}
                      {state === "saved" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <Check className="h-3 w-3" />
                          تم الحفظ
                        </span>
                      )}
                      {state === "error" && (
                        <span className="text-[11px] font-medium text-red-700">
                          خطأ
                        </span>
                      )}
                      {state === "idle" && (
                        <span className="text-[10px] text-[#847B72]">—</span>
                      )}
                    </td>

                    <td className="p-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/products/${row.id}`}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5DDD2] hover:border-[#1A1A1A]"
                          aria-label="تعديل"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(row)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5DDD2] text-red-700 hover:border-red-400 hover:bg-red-50"
                          aria-label="حذف أو أرشفة"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
