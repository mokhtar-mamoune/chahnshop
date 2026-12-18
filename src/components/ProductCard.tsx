import Link from "next/link";
import { formatMru, unitPriceForQty } from "@/lib/money";
import type { Lang } from "@/lib/i18n";
import type { Product, PriceTier, Category } from "@prisma/client";

type ProductWithRelations = Product & {
  tiers: PriceTier[];
  category: Category | null;
};

export function ProductCard({ product, lang, cnyRate = 36 }: { product: ProductWithRelations; lang: Lang; cnyRate?: number }) {
  const name = lang === "ar" ? product.nameAr : product.nameFr;
  const cny = unitPriceForQty(product.tiers, product.basePriceCny, product.moq);
  const priceMru = cny * cnyRate;
  const discount =
    product.tiers.length > 1
      ? Math.round((1 - cny / product.basePriceCny) * 100)
      : 0;

  return (
    <Link href={`/produit/${product.slug}`} className="product-card group flex flex-col">
      <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
        ) : (
          <div className="grid h-full place-items-center">
            <span className="text-6xl opacity-40 transition-transform duration-500 group-hover:scale-110">📦</span>
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        {discount > 0 && (
          <span className="absolute top-2 end-2 rounded-full bg-red-500 px-2 py-0.5 text-[10px] font-extrabold text-white shadow">
            -{discount}%
          </span>
        )}
        {product.featured && (
          <span className="absolute top-2 start-2 flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950 shadow">
            ★ {lang === "ar" ? "مميز" : "Top"}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
          {product.category ? (lang === "ar" ? product.category.nameAr : product.category.nameFr) : ""}
        </p>
        <h3 className="mt-1 text-sm font-semibold leading-snug line-clamp-2 min-h-[2.5rem] group-hover:text-brand-700 transition-colors">
          {name}
        </h3>
        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <p className="text-lg font-extrabold text-brand-700">{formatMru(priceMru, lang)}</p>
            <p className="text-[11px] text-slate-400">
              {lang === "ar" ? `من ${product.moq} ${product.unit}` : `dès ${product.moq} ${product.unit}`}
            </p>
          </div>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-600 opacity-0 transition-all group-hover:opacity-100 group-hover:bg-brand-600 group-hover:text-white">
            <svg className="h-4 w-4 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </span>
        </div>
      </div>
    </Link>
  );
}
