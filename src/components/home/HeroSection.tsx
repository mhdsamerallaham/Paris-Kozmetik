"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import { Link } from "@/i18n/navigation";

export function HeroSection() {
  const t = useTranslations("hero");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <section className="relative w-full overflow-hidden bg-[#EAE0D2]">
      {/* Accessible H1 for SEO without cluttering the banner artwork */}
      <h1 className="sr-only">
        {isRtl
          ? "باريس كوزمتيك — عطور، مسك، عناية بالبشرة، مكياج وهدايا في إسطنبول"
          : "Paris Kozmetik — Parfüm, Misk, Cilt Bakımı, Makyaj ve Hediyelikler"}
      </h1>

      {/* Single Unified Full-Bleed Hero Banner */}
      <div className="relative aspect-[16/9] min-h-[300px] w-full max-h-[640px] sm:aspect-[1584/672] sm:min-h-[420px] lg:min-h-[540px]">
        <Image
          src="/images/brand/banner-luxury.webp"
          alt={
            isRtl
              ? "باريس كوزمتيك — هدايا، عطور، مكياج وإكسسوارات"
              : "Paris Kozmetik — Hediyelik, Süs, Makyaj ve Parfüm"
          }
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />

        {/* Subtle bottom warm vignette for refined CTA contrast & seamless overlap with category strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#1A120E]/55 via-[#1A120E]/20 to-transparent sm:h-44"
        />

        {/* Single Centered Luxury CTA integrated directly into the hero scene */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="absolute inset-x-0 bottom-12 z-10 flex justify-center px-4 sm:bottom-16 lg:bottom-20"
        >
          <Link
            href="/categories"
            className="inline-flex items-center gap-3 rounded-full border border-[#C9A66B]/60 bg-[#4D0A23]/95 px-7 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#FAF6F0] shadow-[0_10px_30px_rgba(26,18,14,0.35)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#3A071A] hover:border-[#C9A66B] sm:px-9 sm:py-3.5"
          >
            <span>{t("cta")}</span>
            <ArrowIcon className="h-4 w-4 stroke-[1.8]" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
