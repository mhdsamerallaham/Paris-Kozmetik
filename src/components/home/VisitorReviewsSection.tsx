"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { Star, MapPin, ExternalLink } from "lucide-react";
import { STORE_CONFIG } from "@/lib/store-config";
import type { AppLocale } from "@/i18n/routing";

const REVIEWS = [
  {
    id: "haidar",
    author: "Haidar Alshaek",
    initial: "H",
    avatarBg: "bg-[#5E35B1]",
    originalText: "افضل محل بالفاتح",
    trTranslation: "Fatih'teki en iyi mağaza",
    photo: "/images/reviews/haidar-bouquet.webp",
  },
  {
    id: "matbah-noor",
    author: "matbah noor مطبخ نور",
    initial: "M",
    avatarBg: "bg-[#4D0A23]",
    originalText:
      "اخدت من عندكم مسك الطهارة و عطور جدا جميلة يسلم دياتكم، معاملتكم بتجنن، الله يرزقكم يارب",
    trTranslation:
      "Sizden Musk Al-Tahara ve çok güzel parfümler aldım, ellerinize sağlık, ilginiz harika, Allah bol kazanç versin.",
    photo: null,
  },
  {
    id: "fatma",
    author: "fatma alzumaili",
    initial: "F",
    avatarBg: "bg-[#C2185B]",
    originalText: "ماشاءالله موفقين محل بجنن",
    trTranslation: "Maşallah başarılar dilerim, harika bir mağaza.",
    photo: null,
  },
];

export function VisitorReviewsSection() {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";

  return (
    <section
      id="reviews"
      className="mx-auto max-w-[1320px] px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-px w-7 bg-[var(--accent-gold)]"
            />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4D0A23]">
              Google Maps
            </span>
          </div>
          <h2 className="font-display text-2xl font-medium text-[var(--ink-primary)] sm:text-3xl">
            {isAr ? "آراء زوارنا" : "Ziyaretçilerimizin Yorumları"}
          </h2>
          <p className="mt-2 max-w-xl text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
            {isAr
              ? "تقييمات حقيقية من زوار متجر باريس كوزمتيك في الفاتح بإسطنبول."
              : "Fatih İstanbul'daki Paris Kozmetik mağazamızı ziyaret eden misafirlerimizin gerçek Google yorumları."}
          </p>
        </div>

        <a
          href={STORE_CONFIG.googleMapsDirectUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#4D0A23] px-6 py-3 text-xs font-semibold text-[#FAF6F0] shadow-[0_8px_22px_rgba(77,10,35,0.2)] transition-all hover:-translate-y-0.5 hover:bg-[#3A071A]"
        >
          <MapPin className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
          <span>{isAr ? "زورونا عبر خرائط غوغل" : "Bizi Ziyaret Edin"}</span>
          <ExternalLink className="h-3.5 w-3.5 stroke-[1.8]" aria-hidden="true" />
        </a>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {REVIEWS.map((review) => (
          <article
            key={review.id}
            className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-white p-6 shadow-[0_6px_24px_rgba(26,26,26,0.04)]"
          >
            <div>
              {/* Author header */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${review.avatarBg}`}
                  >
                    {review.initial}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                      {review.author}
                    </h3>
                    <div
                      className="mt-0.5 flex items-center gap-0.5"
                      aria-label="5 / 5"
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <span className="rounded-full bg-[var(--bg-sand)] px-2.5 py-0.5 text-[10px] font-medium text-[var(--ink-secondary)]">
                  Google
                </span>
              </div>

              {/* Review text */}
              <p
                dir="rtl"
                className="mt-4 text-sm leading-relaxed text-[var(--ink-primary)]"
              >
                &ldquo;{review.originalText}&rdquo;
              </p>

              {!isAr && (
                <p className="mt-2 border-t border-[var(--border-hairline)]/60 pt-2 text-xs italic text-[var(--ink-secondary)]">
                  {review.trTranslation}
                </p>
              )}
            </div>

            {review.photo && (
              <div className="relative mt-4 aspect-[16/10] w-full overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-card-soft)]">
                <Image
                  src={review.photo}
                  alt={
                    isAr
                      ? "صورة باقة ورد من تقييم أحد زوار باريس كوزمتيك"
                      : "Paris Kozmetik ziyaretçi yorumu buket fotoğrafı"
                  }
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
