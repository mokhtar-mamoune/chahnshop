"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminSaveSettings } from "@/app/actions";

export function PaymentSettingsForm({
  groups,
  values,
}: {
  groups: { title: string; fields: { key: string; label: string; placeholder: string }[] }[];
  values: Record<string, string>;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const input = "w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm";

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const entries: [string, string][] = [];
    for (const [k, v] of fd.entries()) entries.push([k, String(v)]);
    startTransition(async () => {
      await adminSaveSettings(entries);
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {groups.map((g) => (
        <div key={g.title} className="rounded-2xl border border-slate-200 bg-white p-5">
          <h3 className="font-bold mb-4">{g.title}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {g.fields.map((f) => (
              <div key={f.key}>
                <label className="text-xs font-semibold text-slate-500">{f.label}</label>
                <input name={f.key} defaultValue={values[f.key] ?? ""} placeholder={f.placeholder} className={`mt-1 ${input}`} />
              </div>
            ))}
          </div>
        </div>
      ))}
      <button
        disabled={pending}
        className="rounded-xl bg-brand-600 px-8 py-3 font-bold text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "…" : "Enregistrer"}
      </button>
    </form>
  );
}
