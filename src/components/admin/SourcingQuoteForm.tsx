"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminQuoteSourcing } from "@/app/actions";

export function SourcingQuoteForm({
  id,
  currentQuote,
  currentNote,
  labels,
}: {
  id: string;
  currentQuote: number | null;
  currentNote: string;
  labels: { quote: string; note: string; send: string; accept: string };
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const input = "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm";

  function submit(accept: boolean) {
    const fd = new FormData(document.getElementById(`sq-${id}`) as HTMLFormElement);
    const quote = parseFloat(String(fd.get("quote") ?? "0")) || 0;
    const note = String(fd.get("note") ?? "");
    startTransition(async () => {
      await adminQuoteSourcing(id, quote, note, accept);
      router.refresh();
    });
  }

  return (
    <form id={`sq-${id}`} className="mt-4 grid gap-3 sm:grid-cols-[1fr_2fr_auto] items-end border-t border-slate-100 pt-4">
      <div>
        <label className="text-xs font-semibold text-slate-500">{labels.quote}</label>
        <input name="quote" type="number" min="0" step="0.01" defaultValue={currentQuote ?? ""} className={`mt-1 ${input}`} />
      </div>
      <div>
        <label className="text-xs font-semibold text-slate-500">{labels.note}</label>
        <input name="note" defaultValue={currentNote} className={`mt-1 ${input}`} />
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() => submit(false)}
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {labels.send}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => submit(true)}
          className="rounded-xl border border-emerald-300 px-4 py-2.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 disabled:opacity-60"
        >
          {labels.accept}
        </button>
      </div>
    </form>
  );
}
