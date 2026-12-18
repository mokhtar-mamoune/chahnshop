"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSourcingRequest } from "@/app/actions";
import type { Lang } from "@/lib/i18n";

export function SourcingForm({
  lang,
  labels,
}: {
  lang: Lang;
  labels: Record<string, string>;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const input =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-500 focus:outline-none";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createSourcingRequest(fd);
      if (res?.error) setError(res.error);
      else router.push("/sourcing?ok=1");
    });
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.name} *</label>
          <input name="name" required className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.phone} *</label>
          <input name="phone" required type="tel" dir="ltr" placeholder="+222 XX XX XX XX" className={`mt-1 ${input}`} />
        </div>
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500">{labels.productWanted} *</label>
        <input name="productName" required placeholder={lang === "ar" ? "مثال: ساعات ذكية" : "Ex : montres connectées"} className={`mt-1 ${input}`} />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500">{labels.description}</label>
        <textarea name="description" rows={3} className={`mt-1 ${input}`} placeholder={lang === "ar" ? "المواصفات، الماركة، اللون…" : "Spécifications, marque, couleur…"} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.quantity}</label>
          <input name="quantity" className={`mt-1 ${input}`} placeholder="100" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.budget}</label>
          <input name="budget" type="number" min="0" className={`mt-1 ${input}`} placeholder="500000" />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">{labels.deadline}</label>
          <input name="deadline" className={`mt-1 ${input}`} placeholder={lang === "ar" ? "3 أسابيع" : "3 semaines"} />
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand-600 py-4 font-bold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "…" : labels.submit}
      </button>
    </form>
  );
}
