"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminUpdateRate } from "@/app/actions";

export function RateForm({ currency, current, label }: { currency: "CNY" | "USD"; current: number; label: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        const rate = parseFloat(String(fd.get("rate")));
        startTransition(async () => {
          await adminUpdateRate(currency, rate);
          router.refresh();
        });
      }}
      className="flex items-end gap-3"
    >
      <div className="flex-1">
        <label className="text-xs font-semibold text-slate-500">{label}</label>
        <input
          name="rate"
          type="number"
          step="0.0001"
          min="0"
          defaultValue={current}
          className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold"
        />
      </div>
      <button
        disabled={pending}
        className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "…" : "OK"}
      </button>
    </form>
  );
}
