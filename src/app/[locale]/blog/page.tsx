import type { Metadata } from "next";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { createPublicClient } from "@/utils/supabase/public";
import { StoreShell } from "@/components/layout/StoreShell";
import { buildBreadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";

  return buildPageMetadata({
    locale: safeLocale,
    path: "/blog",
    title: isAr
      ? "دليل العناية والهدايا | باريس كوزمتيك"
      : "Bakım ve Hediye Rehberi | Paris Kozmetik",
    description: isAr
      ? "مقالات عملية ومبسطة حول العطور، المسك، العناية اليومية وتنسيق الهدايا من باريس كوزمتيك."
      : "Parfüm, misk, günlük bakım ve hediye seçimi üzerine sade ve pratik rehberler.",
  });
}

export default async function BlogIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";
  const supabase = createPublicClient();

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "دليل العناية والهدايا" : "Bakım Rehberi", path: "/blog" },
  ]);

  const { data: posts } = await supabase
    .from("blog_posts")
    .select(
      "id, slug, title_ar, title_tr, excerpt_ar, excerpt_tr, cover_image_url, published_at"
    )
    .eq("is_published", true)
    .order("published_at", { ascending: false });

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="font-display text-3xl font-medium text-[var(--ink-primary)] sm:text-4xl">
          {isAr ? "دليل العناية والهدايا" : "Bakım ve Hediye Rehberi"}
        </h1>
        <p className="mt-2 max-w-xl text-xs text-[var(--ink-secondary)] sm:text-sm">
          {isAr
            ? "نصائح عملية ومعلومات مبسطة للاستفادة اليومية من منتجات العطور والعناية."
            : "Parfüm, misk ve hediye seçiminde pratik ve güvenilir bilgiler."}
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {(posts ?? []).map((post) => {
            const title = isAr ? post.title_ar : post.title_tr;
            const excerpt = isAr ? post.excerpt_ar : post.excerpt_tr;
            return (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="group overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-white transition-shadow hover:shadow-md"
              >
                {post.cover_image_url && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--bg-card-soft)]">
                    <Image
                      src={post.cover_image_url}
                      alt={title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                )}
                <div className="p-6">
                  <h2 className="font-display text-xl font-medium text-[var(--ink-primary)] group-hover:underline">
                    {title}
                  </h2>
                  {excerpt && (
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--ink-secondary)] sm:text-sm">
                      {excerpt}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </StoreShell>
  );
}
