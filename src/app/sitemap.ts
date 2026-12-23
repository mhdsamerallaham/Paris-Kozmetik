import type { MetadataRoute } from "next";
import { createPublicClient } from "@/utils/supabase/public";
import { localizedUrl } from "@/lib/seo";
import type { AppLocale } from "@/i18n/routing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales: readonly AppLocale[] = ["tr", "ar"];
  const staticPaths = [
    "",
    "/categories",
    "/about",
    "/contact",
    "/faq",
    "/shipping-returns",
    "/blog",
  ];

  const entries: MetadataRoute.Sitemap = [];
  const now = new Date();

  const pushBilingual = (
    path: string,
    lastModified: Date,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]
  ) => {
    const trUrl = localizedUrl("tr", path);
    const arUrl = localizedUrl("ar", path);
    for (const locale of locales) {
      entries.push({
        url: locale === "tr" ? trUrl : arUrl,
        lastModified,
        changeFrequency,
        priority,
        alternates: {
          languages: {
            tr: trUrl,
            ar: arUrl,
            "x-default": trUrl,
          },
        },
      });
    }
  };

  for (const path of staticPaths) {
    pushBilingual(
      path,
      now,
      path === "" ? 1.0 : path === "/categories" ? 0.9 : 0.7,
      path === "" || path === "/categories" ? "daily" : "weekly"
    );
  }

  const supabase = createPublicClient();
  const [catsRes, prodsRes, postsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("slug, updated_at")
      .eq("is_active", true),
    supabase
      .from("products")
      .select("slug, updated_at")
      .eq("is_published", true)
      .eq("is_archived", false),
    supabase
      .from("blog_posts")
      .select("slug, updated_at")
      .eq("is_published", true),
  ]);

  for (const cat of catsRes.data ?? []) {
    pushBilingual(
      `/categories/${cat.slug}`,
      new Date(cat.updated_at),
      0.85,
      "weekly"
    );
  }

  for (const prod of prodsRes.data ?? []) {
    pushBilingual(
      `/products/${prod.slug}`,
      new Date(prod.updated_at),
      0.8,
      "daily"
    );
  }

  for (const post of postsRes.data ?? []) {
    pushBilingual(
      `/blog/${post.slug}`,
      new Date(post.updated_at),
      0.7,
      "monthly"
    );
  }

  return entries;
}
