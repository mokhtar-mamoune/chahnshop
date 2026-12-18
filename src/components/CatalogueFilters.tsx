"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { dict } from "@/lib/i18n";

export function CatalogueFilters({
  lang,
  categories,
  current,
}: {
  lang: Lang;
  categories: { slug: string; name: string }[];
  current: { q: string; categorie: string; tri: string };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const t = dict[lang];
  const [q, setQ] = useState(current.q);

  function apply(next: Partial<typeof current>) {
    const sp = new URLSearchParams(params.toString());
    const merged = { ...current, ...next };
    for (const [k, v] of Object.entries(merged)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    sp.delete("page");
    router.push(`/catalogue?${sp.toString()}`);
  }

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row sm:items-center">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply({ q });
        }}
        className="flex-1"
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t.search}
          className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
        />
      </form>

      <select
        value={current.categorie}
        onChange={(e) => apply({ categorie: e.target.value })}
        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
      >
        <option value="">{t.allCategories}</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <select
        value={current.tri}
        onChange={(e) => apply({ tri: e.target.value })}
        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm bg-white"
      >
        <option value="recent">{lang === "ar" ? "الأحدث" : "Plus récents"}</option>
        <option value="prix-asc">{lang === "ar" ? "السعر: من الأقل" : "Prix croissant"}</option>
        <option value="prix-desc">{lang === "ar" ? "السعر: من الأعلى" : "Prix décroissant"}</option>
      </select>
    </div>
  );
}
