"use client";

import Image from "next/image";
import { useLocale } from "next-intl";
import { Plus, MessageCircle } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useCart } from "@/components/cart/CartProvider";
import { buildWhatsAppUrl } from "@/lib/store-config";
import { localizedUrl } from "@/lib/seo";
import type { ProductRecord } from "@/lib/catalog";
import type { AppLocale } from "@/i18n/routing";

export function ProductCard({ product }: { product: ProductRecord }) {
  const locale = useLocale() as AppLocale;
  const isAr = locale === "ar";
  const { addItem } = useCart();

  const title = isAr ? product.name_ar : product.name_tr;
  const desc = isAr
    ? product.short_description_ar
    : product.short_description_tr;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const productUrl = localizedUrl(locale, `/products/${product.slug}`);
  const restockMsg = isAr
    ? `مرحباً باريس كوزمتيك، متى يتوفر هذا المنتج من جديد؟\n${title}\n${productUrl}`
    : `Merhaba Paris Kozmetik, şu ürün ne zaman tekrar stokta olacak?\n${title}\n${productUrl}`;

  function handleAddToCart() {
    addItem({
      productId: product.id,
      slug: product.slug,
      nameAr: product.name_ar,
      nameTr: product.name_tr,
      image: product.cover_image,
      priceTry: product.price_try,
      priceVerified: product.price_verified,
      stock: product.stock,
    });
  }

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border border-[var(--border-hairline)]/85 bg-white transition-shadow duration-300 hover:shadow-[0_12px_28px_rgba(26,26,26,0.06)] ${
        isOutOfStock ? "opacity-85" : ""
      }`}
    >
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square w-full overflow-hidden bg-[var(--bg-card-soft)]"
      >
        <Image
          src={product.cover_image}
          alt={title}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 20vw"
          className={`object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
            isOutOfStock ? "grayscale-[35%]" : ""
          }`}
        />
        {isOutOfStock && (
          <span className="absolute top-2.5 start-2.5 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-sm">
            {isAr ? "نفدت الكمية" : "Tükendi"}
          </span>
        )}
        {isLowStock && (
          <span className="absolute top-2.5 start-2.5 rounded-full bg-red-600/95 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
            {isAr ? `أسرعي! باقي ${product.stock}` : `Yetiş! Son ${product.stock} adet`}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-3.5 sm:p-4">
        <div>
          <Link href={`/products/${product.slug}`}>
            <h3 className="line-clamp-2 text-[13px] leading-snug font-semibold text-[var(--ink-primary)] group-hover:underline">
              {title}
            </h3>
          </Link>
          {desc && (
            <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-[var(--ink-secondary)]">
              {desc}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-hairline)]/50 pt-2.5">
          {product.price_verified ? (
            <span
              dir="ltr"
              className="text-sm font-semibold text-[var(--ink-primary)]"
            >
              {product.price_try.toLocaleString("tr-TR")} TL
            </span>
          ) : (
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              {isAr ? "السعر عند التأكيد" : "Fiyat teyitli"}
            </span>
          )}

          {isOutOfStock ? (
            <a
              href={buildWhatsAppUrl(restockMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ink-primary)]/25 bg-[var(--bg-vellum)] px-2.5 py-1.5 text-[10.5px] font-semibold text-[var(--ink-primary)] transition-colors hover:border-[var(--ink-primary)]"
            >
              <MessageCircle className="h-3 w-3" />
              <span>{isAr ? "متى يتوفر؟" : "Ne zaman gelecek?"}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handleAddToCart}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--ink-primary)] text-white transition-colors hover:bg-[#3A342F]"
              aria-label={isAr ? "أضيفي للسلة" : "Sepete Ekle"}
            >
              <Plus className="h-4 w-4 stroke-[2]" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
