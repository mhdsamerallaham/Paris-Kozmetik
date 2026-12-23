"use client";

import { useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Upload,
  Star,
  ArrowUp,
  ArrowDown,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { saveProductAction } from "@/app/admin/actions";

interface ImageDraft {
  url: string;
  alt_ar: string;
  alt_tr: string;
  is_cover: boolean;
}

export interface ProductEditorInitial {
  id?: string;
  category_id: string;
  slug: string;
  name_ar: string;
  name_tr: string;
  short_description_ar: string;
  short_description_tr: string;
  description_ar: string;
  description_tr: string;
  usage_ar: string;
  usage_tr: string;
  seo_title_ar: string;
  seo_title_tr: string;
  seo_description_ar: string;
  seo_description_tr: string;
  price_try: number;
  price_verified: boolean;
  stock: number;
  is_bestseller: boolean;
  is_published: boolean;
  images: ImageDraft[];
}

async function compressImageFile(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const maxDim = 1200;
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, width, height);

  return await new Promise<Blob>((resolve) => {
    canvas.toBlob(
      (blob) => resolve(blob ?? file),
      "image/webp",
      0.84
    );
  });
}

function slugify(text: string): string {
  return text
    .toLocaleLowerCase("tr-TR")
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductEditorClient({
  initial,
  categories,
}: {
  initial: ProductEditorInitial;
  categories: Array<{ id: string; name_tr: string }>;
}) {
  const router = useRouter();
  const [form, setForm] = useState<ProductEditorInitial>(initial);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleFileUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);

    try {
      const supabase = createClient();
      const uploaded: ImageDraft[] = [];

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setError("Yalnızca görsel dosyaları (JPG, PNG, WebP) yüklenebilir.");
          continue;
        }
        if (file.size > 10 * 1024 * 1024) {
          setError("Görsel 10 MB'dan büyük olamaz.");
          continue;
        }

        const compressed = await compressImageFile(file);
        const fileName = `uploads/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
        const { error: uploadErr } = await supabase.storage
          .from("product-images")
          .upload(fileName, compressed, {
            contentType: "image/webp",
            upsert: true,
          });

        if (uploadErr) {
          setError(`Görsel yüklenemedi: ${uploadErr.message}`);
          continue;
        }

        const { data: pub } = supabase.storage
          .from("product-images")
          .getPublicUrl(fileName);

        uploaded.push({
          url: pub.publicUrl,
          alt_ar: form.name_ar,
          alt_tr: form.name_tr,
          is_cover: form.images.length === 0 && uploaded.length === 0,
        });
      }

      if (uploaded.length > 0) {
        setForm((prev) => ({ ...prev, images: [...prev.images, ...uploaded] }));
      }
    } finally {
      setUploading(false);
    }
  }

  function setCover(index: number) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({ ...img, is_cover: i === index })),
    }));
  }

  function moveImage(index: number, delta: -1 | 1) {
    setForm((prev) => {
      const next = [...prev.images];
      const target = index + delta;
      if (target < 0 || target >= next.length) return prev;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, images: next };
    });
  }

  function removeImage(index: number) {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await saveProductAction(form);
      if (res.error) {
        setError(res.error);
      } else {
        router.push("/admin/products");
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DDD2] bg-white hover:border-[#1A1A1A]"
          >
            <ArrowLeft className="h-4 w-4 rotate-180" />
          </Link>
          <h1 className="text-xl font-semibold">
            {form.id ? "تعديل المنتج" : "إضافة منتج جديد"}
          </h1>
        </div>
        <button
          type="submit"
          disabled={isPending || uploading}
          className="rounded-lg bg-[#1A1A1A] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#332E2A] disabled:opacity-50"
        >
          {isPending ? "جاري الحفظ..." : "حفظ المنتج"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-xs text-red-700">
          {error}
        </div>
      )}

      {/* Core Settings */}
      <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5DDD2] bg-white p-5 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium">القسم *</label>
          <select
            required
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name_tr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">الرابط (Slug) *</label>
          <input
            type="text"
            required
            dir="ltr"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">السعر (TL) *</label>
          <input
            type="number"
            required
            min={0}
            dir="ltr"
            value={form.price_try}
            onChange={(e) =>
              setForm({ ...form, price_try: Number(e.target.value) })
            }
            className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs font-semibold"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">المخزون *</label>
          <input
            type="number"
            required
            min={0}
            dir="ltr"
            value={form.stock}
            onChange={(e) =>
              setForm({ ...form, stock: Number(e.target.value) })
            }
            className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs font-semibold"
          />
        </div>

        <div className="flex flex-wrap gap-6 pt-2 sm:col-span-2 lg:col-span-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.is_bestseller}
              onChange={(e) =>
                setForm({ ...form, is_bestseller: e.target.checked })
              }
              className="h-4 w-4 accent-[#1A1A1A]"
            />
            <span>عرض في الأكثر مبيعاً</span>
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-medium">
            <input
              type="checkbox"
              checked={form.is_published}
              onChange={(e) =>
                setForm({ ...form, is_published: e.target.checked })
              }
              className="h-4 w-4 accent-[#1A1A1A]"
            />
            <span>منشور في المتجر</span>
          </label>
        </div>
      </div>

      {/* Bilingual Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Turkish */}
        <div className="space-y-3 rounded-xl border border-[#E5DDD2] bg-white p-5">
          <h2 className="text-sm font-semibold">Türkçe İçerik</h2>
          <div>
            <label className="mb-1 block text-xs font-medium">Ürün Adı (TR) *</label>
            <input
              type="text"
              required
              value={form.name_tr}
              onChange={(e) =>
                setForm({
                  ...form,
                  name_tr: e.target.value,
                  slug: form.id ? form.slug : slugify(e.target.value),
                })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Kısa Açıklama (TR)</label>
            <input
              type="text"
              value={form.short_description_tr}
              onChange={(e) =>
                setForm({ ...form, short_description_tr: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Detaylı Açıklama (TR)</label>
            <textarea
              rows={4}
              value={form.description_tr}
              onChange={(e) =>
                setForm({ ...form, description_tr: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Kullanım Şekli (TR)</label>
            <textarea
              rows={2}
              value={form.usage_tr}
              onChange={(e) => setForm({ ...form, usage_tr: e.target.value })}
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">SEO Başlığı (TR)</label>
            <input
              type="text"
              value={form.seo_title_tr}
              onChange={(e) =>
                setForm({ ...form, seo_title_tr: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">SEO Açıklaması (TR)</label>
            <input
              type="text"
              value={form.seo_description_tr}
              onChange={(e) =>
                setForm({ ...form, seo_description_tr: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
        </div>

        {/* Arabic */}
        <div
          dir="rtl"
          className="space-y-3 rounded-xl border border-[#E5DDD2] bg-white p-5"
        >
          <h2 className="text-sm font-semibold">المحتوى العربي</h2>
          <div>
            <label className="mb-1 block text-xs font-medium">اسم المنتج (AR) *</label>
            <input
              type="text"
              required
              value={form.name_ar}
              onChange={(e) => setForm({ ...form, name_ar: e.target.value })}
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">وصف مختصر (AR)</label>
            <input
              type="text"
              value={form.short_description_ar}
              onChange={(e) =>
                setForm({ ...form, short_description_ar: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">الوصف التفصيلي (AR)</label>
            <textarea
              rows={4}
              value={form.description_ar}
              onChange={(e) =>
                setForm({ ...form, description_ar: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">طريقة الاستخدام (AR)</label>
            <textarea
              rows={2}
              value={form.usage_ar}
              onChange={(e) => setForm({ ...form, usage_ar: e.target.value })}
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">عنوان SEO (AR)</label>
            <input
              type="text"
              value={form.seo_title_ar}
              onChange={(e) =>
                setForm({ ...form, seo_title_ar: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">وصف SEO (AR)</label>
            <input
              type="text"
              value={form.seo_description_ar}
              onChange={(e) =>
                setForm({ ...form, seo_description_ar: e.target.value })
              }
              className="w-full rounded-lg border border-[#E5DDD2] px-3 py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Multi-Image Upload & Reorder */}
      <div className="rounded-xl border border-[#E5DDD2] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold">صور المنتج</h2>
            <p className="text-[11px] text-[#5C544D]">
              اختر عدة صور من معرض الهاتف أو الكمبيوتر؛ يتم ضغطها ورفعها تلقائياً.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#1A1A1A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#332E2A]">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? "جاري الرفع..." : "رفع الصور"}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              disabled={uploading}
              onChange={(e) => handleFileUpload(e.target.files)}
              className="hidden"
            />
          </label>
        </div>

        {form.images.length > 0 && (
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            {form.images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className={`overflow-hidden rounded-xl border-2 bg-[#FAF6F0] ${
                  img.is_cover ? "border-[#1A1A1A]" : "border-[#E5DDD2]"
                }`}
              >
                <div className="relative aspect-square w-full">
                  <Image
                    src={img.url}
                    alt={img.alt_tr || "Ürün"}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                  {img.is_cover && (
                    <span className="absolute top-1.5 start-1.5 rounded bg-[#1A1A1A] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      Kapak
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between p-1.5">
                  <button
                    type="button"
                    onClick={() => setCover(idx)}
                    title="Kapak yap"
                    className="p-1 text-[#5C544D] hover:text-amber-600"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${img.is_cover ? "fill-amber-500 text-amber-500" : ""}`}
                    />
                  </button>
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, -1)}
                      disabled={idx === 0}
                      className="p-1 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 1)}
                      disabled={idx === form.images.length - 1}
                      className="p-1 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="p-1 text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </form>
  );
}
