"use client";

import { useState, useTransition } from "react";
import { submitPaymentProof } from "@/app/actions";

export function PaymentProofForm({
  orderNumber,
  labels,
}: {
  orderNumber: string;
  labels: { upload: string; proof: string; senderPhone: string; reference: string; submit: string };
}) {
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) setPreview(URL.createObjectURL(f));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await submitPaymentProof(orderNumber, fd);
      if (res.ok) setDone(true);
    });
  }

  if (done) return null; // la page se revalide et affiche l'état "preuve envoyée"

  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <h2 className="font-bold">{labels.proof}</h2>
      <div>
        <label className="text-xs font-semibold text-slate-500">{labels.senderPhone}</label>
        <input name="senderPhone" type="tel" dir="ltr" className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500">{labels.reference}</label>
        <input name="reference" className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm" />
      </div>
      <div>
        <label className="block cursor-pointer rounded-xl border-2 border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 hover:border-brand-400">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="preview" className="mx-auto max-h-40 rounded-lg" />
          ) : (
            labels.upload
          )}
          <input name="proof" type="file" accept="image/*" capture="environment" className="hidden" onChange={onChange} />
        </label>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-slate-900 py-3 font-bold text-white hover:bg-slate-800 disabled:opacity-60"
      >
        {pending ? "…" : labels.submit}
      </button>
    </form>
  );
}
