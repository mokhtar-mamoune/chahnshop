"use client";

import { useState } from "react";

export type TierRow = { minQty: string; maxQty: string; priceCny: string };

export function TiersEditor({
  initial,
  labels,
}: {
  initial: TierRow[];
  labels: { title: string; qty: string; until: string; priceCny: string; add: string; remove: string };
}) {
  const [rows, setRows] = useState<TierRow[]>(initial);
  const input = "w-full rounded-lg border border-slate-200 px-2 py-1.5 text-xs";

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-semibold text-slate-500">{labels.title}</label>
        <button
          type="button"
          onClick={() => setRows([...rows, { minQty: "", maxQty: "", priceCny: "" }])}
          className="text-xs font-bold text-brand-600 hover:underline"
        >
          + {labels.add}
        </button>
      </div>
      <div className="space-y-2">
        {rows.map((r, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
            <input
              className={input}
              type="number" min="1" placeholder={labels.qty}
              value={r.minQty}
              onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, minQty: e.target.value } : x)))}
            />
            <input
              className={input}
              type="number" min="1" placeholder={labels.until}
              value={r.maxQty}
              onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, maxQty: e.target.value } : x)))}
            />
            <input
              className={input}
              type="number" step="0.01" min="0" placeholder={labels.priceCny + " (¥)"}
              value={r.priceCny}
              onChange={(e) => setRows(rows.map((x, j) => (j === i ? { ...x, priceCny: e.target.value } : x)))}
            />
            <button
              type="button"
              onClick={() => setRows(rows.filter((_, j) => j !== i))}
              className="text-xs text-red-500 font-bold px-1"
            >
              {labels.remove}
            </button>
          </div>
        ))}
        {rows.length === 0 && <p className="text-xs text-slate-400">—</p>}
      </div>
      <input
        type="hidden"
        name="tiersJson"
        value={JSON.stringify(
          rows
            .filter((r) => r.minQty && r.priceCny)
            .map((r) => ({
              minQty: parseInt(r.minQty) || 0,
              maxQty: r.maxQty ? parseInt(r.maxQty) : null,
              priceCny: parseFloat(r.priceCny) || 0,
            }))
        )}
      />
    </div>
  );
}
