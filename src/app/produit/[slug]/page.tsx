import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getRates, formatMru, formatCny, unitPriceForQty } from "@/lib/money";
import { AddToCartForm } from "@/components/AddToCartForm";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = await prisma.product.findUnique({ where: { slug } });
  return { title: p ? `${p.nameFr} — ChahnShop` : "ChahnShop" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const lang = await getLang();
  const t = dict[lang];
  const rates = await getRates();
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { tiers: true, category: true },
  });
  if (!product || product.status !== "ACTIVE") notFound();

  const name = lang === "ar" ? product.nameAr : product.nameFr;
  const desc = lang === "ar" ? product.descriptionAr ?? product.description : product.description;
  const tiers = [...product.tiers].sort((a, b) => a.minQty - b.minQty);

  // Produits similaires
  const related = await prisma.product.findMany({
    where: {
      status: "ACTIVE",
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: { tiers: true, category: true },
    take: 4,
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <nav className="text-sm text-slate-400 mb-6">
        <Link href="/" className="hover:text-brand-600">{t.siteName}</Link>
        {" / "}
        <Link href="/catalogue" className="hover:text-brand-600">{t.catalog}</Link>
        {product.category && (
          <>
            {" / "}
            <Link
              href={`/catalogue?categorie=${product.category.slug}`}
              className="hover:text-brand-600"
            >
              {lang === "ar" ? product.category.nameAr : product.category.nameFr}
            </Link>
          </>
        )}
        {" / "}
        <span className="text-slate-600">{name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Image */}
        <div className="aspect-square rounded-2xl border border-slate-200 bg-white overflow-hidden">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full place-items-center text-8xl text-slate-200">📦</div>
          )}
        </div>

        {/* Infos */}
        <div>
          {product.category && (
            <p className="text-sm text-brand-600 font-medium">
              {lang === "ar" ? product.category.nameAr : product.category.nameFr}
            </p>
          )}
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold">{name}</h1>

          <div className="mt-4">
            <p className="text-3xl font-extrabold text-brand-700">
              {formatMru(product.basePriceCny * rates.CNY, lang)}
              <span className="text-sm font-normal text-slate-400 ms-2">/ {product.unit}</span>
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {formatCny(product.basePriceCny)} × {rates.CNY} MRU · {t.currencyNote}
            </p>
          </div>

          {desc && (
            <p className="mt-5 text-slate-600 whitespace-pre-line leading-relaxed">{desc}</p>
          )}

          {/* Paliers de prix */}
          {(tiers.length > 0 || product.moq > 1) && (
            <div className="mt-6 rounded-2xl border border-slate-200 overflow-hidden">
              <p className="bg-slate-50 px-4 py-2 text-sm font-semibold">{t.tierPricing}</p>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xs">
                    <th className="px-4 py-2 text-start font-medium">{t.qty}</th>
                    <th className="px-4 py-2 text-end font-medium">{t.unitPrice}</th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.length > 0
                    ? tiers.map((tier, i) => (
                        <tr key={tier.id} className="border-b border-slate-50 last:border-0">
                          <td className="px-4 py-2">
                            {tier.minQty}
                            {tier.maxQty ? ` – ${tier.maxQty}` : "+"} {product.unit}
                            {i === 0 && (
                              <span className="ms-2 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">
                                MOQ
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-2 text-end font-semibold">
                            {formatMru(tier.priceCny * rates.CNY, lang)}
                          </td>
                        </tr>
                      ))
                    : (
                        <tr>
                          <td className="px-4 py-2">
                            {product.moq}+ {product.unit}
                          </td>
                          <td className="px-4 py-2 text-end font-semibold">
                            {formatMru(product.basePriceCny * rates.CNY, lang)}
                          </td>
                        </tr>
                      )}
                </tbody>
              </table>
            </div>
          )}

          <AddToCartForm
            productId={product.id}
            moq={product.moq}
            unit={lang === "ar" ? product.unit : product.unit}
            labels={{
              add: t.addToCart,
              qty: t.qty,
              minQty: t.minQty,
              moqWarning: t.moqWarning.replace("{moq}", String(product.moq)).replace("{unit}", product.unit),
            }}
          />
        </div>
      </div>

      {/* Similaires */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-xl font-bold mb-4">{lang === "ar" ? "منتجات مشابهة" : "Produits similaires"}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => (
              <Link
                key={p.id}
                href={`/produit/${p.slug}`}
                className="rounded-xl border border-slate-200 bg-white p-3 hover:border-brand-300 transition"
              >
                <p className="text-sm font-semibold line-clamp-2">{lang === "ar" ? p.nameAr : p.nameFr}</p>
                <p className="mt-1 text-sm font-bold text-brand-700">
                  {formatMru(unitPriceForQty(p.tiers, p.basePriceCny, p.moq) * rates.CNY, lang)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
