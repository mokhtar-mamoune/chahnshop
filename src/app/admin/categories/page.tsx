import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { adminSaveCategory, adminDeleteCategory } from "@/app/actions";
import { CategoryRowActions } from "@/components/admin/CategoryRowActions";

export const dynamic = "force-dynamic";

export default async function AdminCategories({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const lang = await getLang();
  const ar = lang === "ar";
  const { edit } = await searchParams;

  const categories = await prisma.category.findMany({
    include: { _count: { select: { products: true } } },
    orderBy: { nameFr: "asc" },
  });
  const editing = edit ? categories.find((c) => c.id === edit) : null;

  const input = "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white";

  return (
    <div className="grid gap-8 lg:grid-cols-[360px_1fr]">
      <form action={adminSaveCategory} className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <h2 className="font-bold">{editing ? (ar ? "تعديل" : "Modifier") : (ar ? "فئة جديدة" : "Nouvelle catégorie")}</h2>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div>
          <label className="text-xs font-semibold text-slate-500">Nom (FR)</label>
          <input name="nameFr" required defaultValue={editing?.nameFr} className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Nom (AR)</label>
          <input name="nameAr" required defaultValue={editing?.nameAr} dir="rtl" className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Slug (URL)</label>
          <input name="slug" defaultValue={editing?.slug} dir="ltr" placeholder="electronique" className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Description</label>
          <input name="description" defaultValue={editing?.description ?? ""} className={`mt-1 ${input}`} />
        </div>
        <button className="w-full rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700">
          {editing ? (ar ? "حفظ" : "Enregistrer") : (ar ? "إنشاء" : "Créer")}
        </button>
      </form>

      <div className="space-y-2">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold">{ar ? c.nameAr : c.nameFr} <span className="text-slate-400 font-normal">({c.nameFr})</span></p>
              <p className="text-xs text-slate-400">/{c.slug} · {c._count.products} {ar ? "منتج" : "produits"}</p>
            </div>
            <CategoryRowActions id={c.id} editLabel={ar ? "تعديل" : "Modifier"} deleteLabel={ar ? "حذف" : "Suppr."} />
          </div>
        ))}
      </div>
    </div>
  );
}
