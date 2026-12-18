"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/app/actions";

export function AddToCartForm({
  productId,
  moq,
  labels,
}: {
  productId: string;
  moq: number;
  unit: string;
  labels: { add: string; qty: string; minQty: string; moqWarning: string };
}) {
  const [qty, setQty] = useState(moq);
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  const router = useRouter();

  function submit() {
    startTransition(async () => {
      await addToCart(productId, qty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
      router.refresh();
    });
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-xl border border-slate-200">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(moq, q - Math.max(1, moq)))}
            className="px-4 py-2.5 text-lg text-slate-500 hover:text-brand-600"
          >
            −
          </button>
          <span className="w-16 text-center font-bold">{qty}</span>
          <button
            type="button"
            onClick={() => setQty((q) => q + Math.max(1, moq))}
            className="px-4 py-2.5 text-lg text-slate-500 hover:text-brand-600"
          >
            +
          </button>
        </div>
        <p className="text-xs text-slate-400">{labels.moqWarning}</p>
      </div>

      <div className="flex gap-3">
        <button
          onClick={submit}
          disabled={pending}
          className="flex-1 rounded-xl bg-brand-600 px-6 py-3.5 font-bold text-white shadow hover:bg-brand-700 disabled:opacity-60 transition"
        >
          {added ? "✓" : pending ? "…" : labels.add}
        </button>
        <a
          href="/panier"
          className="rounded-xl border border-slate-200 px-5 py-3.5 font-semibold text-slate-600 hover:border-brand-400 transition"
        >
          🛒
        </a>
      </div>
    </div>
  );
}
