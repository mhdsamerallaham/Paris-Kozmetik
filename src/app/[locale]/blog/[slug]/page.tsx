import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { createPublicClient } from "@/utils/supabase/public";
import { StoreShell } from "@/components/layout/StoreShell";
import { STORE_CONFIG } from "@/lib/store-config";
import {
  absoluteAssetUrl,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  localizedUrl,
} from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;

async function getPost(slug: string) {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("is_published", true)
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const post = await getPost(slug);
  if (!post) return {};
  const isAr = safeLocale === "ar";
  const title = `${isAr ? post.title_ar : post.title_tr} | ${
    isAr ? "باريس كوزمتيك" : "Paris Kozmetik"
  }`;
  const description =
    (isAr ? post.excerpt_ar : post.excerpt_tr) ||
    (isAr
      ? "مقال من دليل العناية والهدايا في باريس كوزمتيك."
      : "Paris Kozmetik bakım ve hediye rehberi yazısı.");

  return buildPageMetadata({
    locale: safeLocale,
    path: `/blog/${slug}`,
    title,
    description,
    image: post.cover_image_url,
    type: "article",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = locale === "ar" ? "ar" : "tr";
  const isAr = safeLocale === "ar";
  const post = await getPost(slug);
  if (!post) notFound();

  const title = isAr ? post.title_ar : post.title_tr;
  const content = (isAr ? post.content_ar : post.content_tr) ?? "";

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: title,
    url: localizedUrl(safeLocale, `/blog/${slug}`),
    image: post.cover_image_url
      ? absoluteAssetUrl(post.cover_image_url)
      : undefined,
    datePublished: post.published_at ?? post.created_at,
    dateModified: post.updated_at ?? post.published_at ?? post.created_at,
    inLanguage: safeLocale,
    publisher: {
      "@type": "Organization",
      name: STORE_CONFIG.brandName[safeLocale],
      logo: {
        "@type": "ImageObject",
        url: absoluteAssetUrl("/images/brand/logo.webp"),
      },
    },
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(safeLocale, [
    { name: isAr ? "الرئيسية" : "Ana Sayfa", path: "" },
    { name: isAr ? "دليل العناية" : "Bakım Rehberi", path: "/blog" },
    { name: title, path: `/blog/${slug}` },
  ]);

  return (
    <StoreShell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <nav className="mb-6 flex items-center gap-2 text-xs text-[var(--ink-muted)]">
          <Link href="/" className="hover:text-[var(--ink-primary)]">
            {isAr ? "الرئيسية" : "Ana Sayfa"}
          </Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-[var(--ink-primary)]">
            {isAr ? "دليل العناية" : "Bakım Rehberi"}
          </Link>
        </nav>

        <h1 className="font-display text-3xl leading-tight font-medium text-[var(--ink-primary)] sm:text-4xl">
          {title}
        </h1>

        {post.cover_image_url && (
          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--border-hairline)]">
            <Image
              src={post.cover_image_url}
              alt={title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-cover"
            />
          </div>
        )}

        <div className="mt-8 space-y-5 text-sm leading-loose text-[var(--ink-secondary)]">
          {content.split("\n\n").map((para: string, idx: number) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </article>
    </StoreShell>
  );
}
