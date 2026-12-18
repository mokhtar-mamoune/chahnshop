import Link from "next/link";
import { prisma } from "@/lib/db";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getRates } from "@/lib/money";
import { ProductCard } from "@/components/ProductCard";
import { CatalogueFilters } from "@/components/CatalogueFilters";

export const dynamic = "force-dynamic";

export default async function CataloguePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categorie?: string; tri?: string; page?: string }>;
}) {
  const lang = await getLang();
  const t = dict[lang];
  const rates = await getRates();
  const { q, categorie, tri = "recent", page = "1" } = await searchParams;
  const perPage = 24;
  const pageNum = Math.max(1, parseInt(page) || 1);

  const category = categorie
    ? await prisma.category.findUnique({ where: { slug: categorie } })
    : null;

  const where = {
    status: "ACTIVE" as const,
    ...(category ? { categoryId: category.id } : {}),
    ...(q
      ? {
          OR: [
            { nameFr: { contains: q, mode: "insensitive" as const } },
            { nameAr: { contains: q } },
            { description: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const orderBy =
    tri === "prix-asc"
      ? { basePriceCny: "asc" as const }
      : tri === "prix-desc"
        ? { basePriceCny: "desc" as const }
        : { createdAt: "desc" as const };

  const [products, total, categories] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { tiers: true, category: true },
      orderBy,
      skip: (pageNum - 1) * perPage,
      take: perPage,
    }),
    prisma.product.count({ where }),
    prisma.category.findMany({ orderBy: { nameFr: "asc" } }),
  ]);

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold">{t.catalog}</h1>
      <p className="text-sm text-slate-500 mt-1">
        {total} {lang === "ar" ? "منتج" : "produits"}
      </p>

      <CatalogueFilters
        lang={lang}
        categories={categories.map((c) => ({
          slug: c.slug,
          name: lang === "ar" ? c.nameAr : c.nameFr,
        }))}
        current={{ q: q ?? "", categorie: categorie ?? "", tri }}
      />

      {products.length === 0 ? (
        <div className="mt-16 text-center text-slate-400">
          <p className="text-lg">{t.emptyCart}</p>
          <Link href="/catalogue" className="mt-4 inline-block text-brand-600 font-semibold">
            {t.continueShopping}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} lang={lang} cnyRate={rates.CNY} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-8 flex justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={`/catalogue?q=${q ?? ""}&categorie=${categorie ?? ""}&tri=${tri}&page=${n}`}
                  className={`grid h-9 w-9 place-items-center rounded-lg text-sm font-semibold ${
                    n === pageNum ? "bg-brand-600 text-white" : "bg-white border border-slate-200 text-slate-600"
                  }`}
                >
                  {n}
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
