"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { Play, ExternalLink } from "lucide-react";
import { STORE_CONFIG } from "@/lib/store-config";
import type { AppLocale } from "@/i18n/routing";

const TIKTOK_VIDEOS = [
  {
    id: 1,
    image: "/images/tiktok/video-1.webp",
    altTr: "Paris Kozmetik mağaza tanıtımı ve parfümler",
    altAr: "جولة في متجر باريس كوزمتيك والعطور",
  },
  {
    id: 2,
    image: "/images/tiktok/video-2.webp",
    altTr: "Yeni gelen peluş ayıcıklar ve hediyelikler",
    altAr: "وصول الدباديب والهدايا الجديدة",
  },
  {
    id: 3,
    image: "/images/tiktok/video-3.webp",
    altTr: "Özel tasarım mavi-beyaz çiçek buketi",
    altAr: "باقة ورد فاخرة بتصميم خاص",
  },
  {
    id: 4,
    image: "/images/tiktok/video-4.webp",
    altTr: "Mağazamızdan hediyelik ve dekoratif ürünler",
    altAr: "هدايا وتحف ديكور من متجرنا",
  },
  {
    id: 5,
    image: "/images/tiktok/video-5.webp",
    altTr: "Misk ve roll-on çeşitleri tanıtımı",
    altAr: "تشكيلة المسك والرول أون الجديدة",
  },
  {
    id: 6,
    image: "/images/tiktok/video-6.webp",
    altTr: "KUDAN oje serisi ve renk seçenekleri",
    altAr: "تشكيلة ألوان طلاء الأظافر الجديدة",
  },
];

export function TikTokShowcaseSection() {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";

  return (
    <section
      id="tiktok"
      className="mx-auto max-w-[1320px] px-4 py-14 sm:px-6 sm:py-18"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-px w-7 bg-[var(--accent-gold)]"
            />
            <span
              dir="ltr"
              className="text-[11px] font-semibold tracking-[0.16em] text-[#4D0A23]"
            >
              {STORE_CONFIG.tiktokHandle}
            </span>
          </div>
          <h2 className="font-display text-2xl leading-tight font-medium text-[var(--ink-primary)] sm:text-3xl">
            {isAr
              ? "تابعونا على تيك توك وكونوا أول من يصل لأحدث المنتجات"
              : "TikTok'ta Takip Edin, En Yeni Ürünlere İlk Siz Yetişin"}
          </h2>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
            {isAr
              ? "مقاطع يومية من داخل متجرنا في الفاتح: أحدث العطور، تغليف الباقات، والهدايا التي تصلنا أولاً بأول."
              : "Fatih'teki mağazamızdan günlük videolar: yeni gelen parfümler, özel buket hazırlıkları ve en trend ürünler."}
          </p>
        </div>

        <a
          href={STORE_CONFIG.tiktokUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-[#4D0A23] px-5 py-2.5 text-xs font-semibold text-[#FAF6F0] shadow-sm transition-colors hover:bg-[#3A071A] sm:self-auto"
        >
          <span>{isAr ? "تابعينا على تيك توك" : "TikTok'ta Takip Et"}</span>
          <ExternalLink className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
        </a>
      </div>

      {/* 6 vertical video cards: 6 cols desktop, 3 cols tablet, 2 cols mobile */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
        {TIKTOK_VIDEOS.map((video) => (
          <a
            key={video.id}
            href={STORE_CONFIG.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block aspect-[3/4] overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[#231B17] shadow-[0_8px_22px_rgba(26,26,26,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(77,10,35,0.16)]"
          >
            <Image
              src={video.image}
              alt={isAr ? video.altAr : video.altTr}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 17vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent opacity-80 transition-opacity group-hover:opacity-95"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-black/40 text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#4D0A23]/90">
                <Play className="ms-0.5 h-4 w-4 fill-white" aria-hidden="true" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
