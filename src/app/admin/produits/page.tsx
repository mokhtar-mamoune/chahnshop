import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";
import { ProductForm } from "@/components/admin/ProductForm";
import { ProductRowActions } from "@/components/admin/ProductRowActions";
import { getRates } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminProducts({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const lang = await getLang();
  const ar = lang === "ar";
  const rates = await getRates();
  const { edit } = await searchParams;

  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      include: { tiers: true, category: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ orderBy: { nameFr: "asc" } }),
  ]);

  const editing = edit
    ? products.find((p) => p.id === edit)
    : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[380px_1fr]">
      <div>
        <h2 className="font-bold mb-3">{editing ? (ar ? "تعديل المنتج" : "Modifier le produit") : (ar ? "منتج جديد" : "Nouveau produit")}</h2>
        <ProductForm
          categories={categories.map((c) => ({ id: c.id, name: ar ? c.nameAr : c.nameFr }))}
          product={editing ? {
            id: editing.id,
            nameFr: editing.nameFr,
            nameAr: editing.nameAr,
            description: editing.description ?? "",
            descriptionAr: editing.descriptionAr ?? "",
            categoryId: editing.categoryId ?? "",
            basePriceCny: editing.basePriceCny,
            moq: editing.moq,
            unit: editing.unit,
            imageUrl: editing.imageUrl ?? "",
            featured: editing.featured,
            status: editing.status,
          } : null}
          tiers={editing?.tiers ?? []}
        />
      </div>

      <div>
        <h2 className="font-bold mb-3">{ar ? "كل المنتجات" : "Tous les produits"} ({products.length})</h2>
        <div className="space-y-2">
          {products.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="h-12 w-12 shrink-0 rounded-lg bg-slate-100 overflow-hidden">
                {p.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.imageUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center">📦</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate">{ar ? p.nameAr : p.nameFr}</p>
                <p className="text-xs text-slate-400">
                  {formatMru(p.basePriceCny * rates.CNY, lang)} · MOQ {p.moq} · {p.tiers.length} palier(s)
                </p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                p.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" :
                p.status === "DRAFT" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-500"
              }`}>
                {p.status}
              </span>
              <ProductRowActions id={p.id} editLabel={ar ? "تعديل" : "Modifier"} deleteLabel={ar ? "حذف" : "Suppr."} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
