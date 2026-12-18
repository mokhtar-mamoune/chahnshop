import { adminSaveProduct } from "@/app/actions";
import { TiersEditor, type TierRow } from "./TiersEditor";

export function ProductForm({
  categories,
  product,
  tiers = [],
}: {
  categories: { id: string; name: string }[];
  product: {
    id: string; nameFr: string; nameAr: string; description: string; descriptionAr: string;
    categoryId: string; basePriceCny: number; moq: number; unit: string;
    imageUrl: string; featured: boolean; status: string;
  } | null;
  tiers?: { minQty: number; maxQty: number | null; priceCny: number }[];
}) {
  const input =
    "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-brand-500 focus:outline-none bg-white";

  const tierRows: TierRow[] = tiers.map((t) => ({
    minQty: String(t.minQty),
    maxQty: t.maxQty ? String(t.maxQty) : "",
    priceCny: String(t.priceCny),
  }));

  return (
    <form action={adminSaveProduct} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
      {product && <input type="hidden" name="id" value={product.id} />}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-500">Nom (FR) *</label>
          <input name="nameFr" required defaultValue={product?.nameFr} className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Nom (AR) *</label>
          <input name="nameAr" required defaultValue={product?.nameAr} dir="rtl" className={`mt-1 ${input}`} />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500">Description (FR)</label>
        <textarea name="description" rows={2} defaultValue={product?.description} className={`mt-1 ${input}`} />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500">Description (AR)</label>
        <textarea name="descriptionAr" rows={2} defaultValue={product?.descriptionAr} dir="rtl" className={`mt-1 ${input}`} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-500">Catégorie</label>
          <select name="categoryId" defaultValue={product?.categoryId ?? ""} className={`mt-1 ${input}`}>
            <option value="">—</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Unité</label>
          <input name="unit" defaultValue={product?.unit ?? "pièce"} className={`mt-1 ${input}`} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs font-semibold text-slate-500">Prix (CNY ¥)</label>
          <input name="basePriceCny" type="number" step="0.01" min="0" required defaultValue={product?.basePriceCny} className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">MOQ</label>
          <input name="moq" type="number" min="1" defaultValue={product?.moq ?? 1} className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">Statut</label>
          <select name="status" defaultValue={product?.status ?? "ACTIVE"} className={`mt-1 ${input}`}>
            <option value="ACTIVE">Actif</option>
            <option value="DRAFT">Brouillon</option>
            <option value="ARCHIVED">Archivé</option>
          </select>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-slate-500">Image (fichier)</label>
          <input name="imageFile" type="file" accept="image/*" className={`mt-1 ${input} file:me-2 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-brand-700`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">…ou URL image</label>
          <input name="imageUrl" type="url" defaultValue={product?.imageUrl} placeholder="https://…" className={`mt-1 ${input}`} />
        </div>
      </div>
      <TiersEditor
        initial={tierRows}
        labels={{
          title: "Paliers de prix (CNY ¥)",
          qty: "Min",
          until: "Max",
          priceCny: "Prix unit.",
          add: "palier",
          remove: "✕",
        }}
      />
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" name="featured" defaultChecked={product?.featured} className="h-4 w-4" />
        Produit en vedette
      </label>
      <button className="w-full rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700">
        {product ? "Enregistrer" : "Créer"}
      </button>
    </form>
  );
}
