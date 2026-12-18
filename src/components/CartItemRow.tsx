"use client";

import { useTransition } from "react";
import { updateCartItem, removeCartItem } from "@/app/actions";

export function CartItemRow({
  itemId,
  name,
  unit,
  qty,
  moq,
  unitPrice,
  lineTotal,
  imageUrl,
}: {
  itemId: string;
  name: string;
  unit: string;
  qty: number;
  moq: number;
  unitPrice: string;
  lineTotal: string;
  imageUrl: string | null;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <div className={`flex gap-3 rounded-2xl border border-slate-200 bg-white p-3 ${pending ? "opacity-60" : ""}`}>
      <div className="h-20 w-20 shrink-0 rounded-xl bg-slate-100 overflow-hidden">
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-2xl">📦</div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold line-clamp-2">{name}</p>
        <p className="text-xs text-slate-400 mt-0.5">
          {unitPrice} / {unit}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center rounded-lg border border-slate-200">
            <button
              onClick={() => startTransition(() => updateCartItem(itemId, qty - moq))}
              className="px-2.5 py-1 text-slate-500 hover:text-brand-600"
            >
              −
            </button>
            <span className="w-10 text-center text-sm font-bold">{qty}</span>
            <button
              onClick={() => startTransition(() => updateCartItem(itemId, qty + moq))}
              className="px-2.5 py-1 text-slate-500 hover:text-brand-600"
            >
              +
            </button>
          </div>
          <p className="font-bold text-brand-700">{lineTotal}</p>
        </div>
      </div>
      <button
        onClick={() => startTransition(() => removeCartItem(itemId))}
        className="self-start text-slate-300 hover:text-red-500 px-1"
        aria-label="delete"
      >
        ✕
      </button>
    </div>
  );
}
