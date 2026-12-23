"use client";

import { useState, useTransition, type FormEvent } from "react";
import { saveCategoryAction } from "@/app/admin/actions";

interface AdminCategoryRow {
  id: string;
  slug: string;
  name_tr: string;
  name_ar: string;
  description_tr: string;
  description_ar: string;
  icon_name: string;
  sort_order: number;
  is_active: boolean;
}

export function AdminCategoriesClient({
  initialCategories,
}: {
  initialCategories: AdminCategoryRow[];
}) {
  const rows = initialCategories;
  const [editing, setEditing] = useState<
    Omit<AdminCategoryRow, "id"> & { id?: string }
  >({
    slug: "",
    name_tr: "",
    name_ar: "",
    description_tr: "",
    description_ar: "",
    icon_name: "Sparkles",
    sort_order: rows.length + 1,
    is_active: true,
  });
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    startTransition(async () => {
      const res = await saveCategoryAction(editing);
      if (res.error) {
        setMsg(`خطأ: ${res.error}`);
      } else {
        setMsg("تم حفظ القسم بنجاح.");
        window.location.reload();
      }
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">الأقسام ({rows.length})</h1>

      {msg && (
        <div className="rounded-lg border border-[#E5DDD2] bg-white px-4 py-2.5 text-xs">
          {msg}
        </div>
      )}

      {/* Add / Edit Form */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5DDD2] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="sm:col-span-2 lg:col-span-4">
          <h2 className="text-sm font-semibold">
            {editing.id ? "تعديل القسم" : "إضافة قسم جديد"}
          </h2>
        </div>

        <input
          type="text"
          required
          placeholder="الاسم بالعربية *"
          value={editing.name_ar}
          onChange={(e) => setEditing({ ...editing, name_ar: e.target.value })}
          className="rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
        />
        <input
          type="text"
          required
          dir="ltr"
          placeholder="الاسم بالتركية (TR) *"
          value={editing.name_tr}
          onChange={(e) => setEditing({ ...editing, name_tr: e.target.value })}
          className="rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
        />
        <input
          type="text"
          required
          dir="ltr"
          placeholder="الرابط (slug مثال: perfumes) *"
          value={editing.slug}
          onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
          className="rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
        />
        <input
          type="number"
          dir="ltr"
          placeholder="الترتيب"
          value={editing.sort_order}
          onChange={(e) =>
            setEditing({ ...editing, sort_order: Number(e.target.value) })
          }
          className="rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2 lg:col-span-4">
          <label className="inline-flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={editing.is_active}
              onChange={(e) =>
                setEditing({ ...editing, is_active: e.target.checked })
              }
              className="h-4 w-4 accent-[#1A1A1A]"
            />
            <span>نشط</span>
          </label>
          <div className="flex gap-2">
            {editing.id && (
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    slug: "",
                    name_tr: "",
                    name_ar: "",
                    description_tr: "",
                    description_ar: "",
                    icon_name: "Sparkles",
                    sort_order: rows.length + 1,
                    is_active: true,
                  })
                }
                className="rounded-lg border border-[#E5DDD2] px-3.5 py-2 text-xs font-medium"
              >
                إلغاء
              </button>
            )}
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-[#1A1A1A] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {isPending ? "جاري الحفظ..." : "حفظ"}
            </button>
          </div>
        </div>
      </form>

      {/* Mobile Cards List */}
      <div className="space-y-2.5 md:hidden">
        {rows.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-[#E5DDD2] bg-white p-3.5"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span
                  dir="ltr"
                  className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-[#F3ECE2] px-1.5 text-[11px] font-bold text-[#1A1A1A]"
                >
                  {cat.sort_order}
                </span>
                <p className="truncate text-sm font-semibold text-[#1A1A1A]">
                  {cat.name_ar}
                </p>
              </div>
              <p className="mt-1 truncate text-xs text-[#5C544D]">
                {cat.name_tr} • <span dir="ltr">{cat.slug}</span>
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                  cat.is_active
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-gray-100 text-gray-600"
                }`}
              >
                {cat.is_active ? "نشط" : "غير نشط"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditing(cat);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="rounded-lg border border-[#E5DDD2] bg-[#FAF6F0] px-3 py-1.5 text-xs font-semibold hover:border-[#1A1A1A]"
              >
                تعديل
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-x-auto rounded-xl border border-[#E5DDD2] bg-white md:block">
        <table className="w-full text-start text-xs">
          <thead>
            <tr className="border-b border-[#E5DDD2] bg-[#FAF6F0] text-[#5C544D]">
              <th className="p-3 text-start">الترتيب</th>
              <th className="p-3 text-start">بالعربية</th>
              <th className="p-3 text-start">بالتركية</th>
              <th className="p-3 text-start">الرابط</th>
              <th className="p-3 text-center">الحالة</th>
              <th className="p-3 text-end">إجراء</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5DDD2]/70">
            {rows.map((cat) => (
              <tr key={cat.id}>
                <td dir="ltr" className="p-3 font-semibold">
                  {cat.sort_order}
                </td>
                <td className="p-3 font-semibold">{cat.name_ar}</td>
                <td className="p-3">{cat.name_tr}</td>
                <td dir="ltr" className="p-3 text-[#5C544D]">
                  {cat.slug}
                </td>
                <td className="p-3 text-center">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      cat.is_active
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {cat.is_active ? "نشط" : "غير نشط"}
                  </span>
                </td>
                <td className="p-3 text-end">
                  <button
                    type="button"
                    onClick={() => setEditing(cat)}
                    className="rounded-md border border-[#E5DDD2] px-2.5 py-1 text-[11px] font-medium hover:border-[#1A1A1A]"
                  >
                    تعديل
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
