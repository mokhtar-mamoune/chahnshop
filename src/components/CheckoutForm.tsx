"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { createOrder } from "@/app/actions";
import type { Lang } from "@/lib/i18n";

export function CheckoutForm({
  lang,
  labels,
  defaultName,
  defaultPhone,
  itemCount,
}: {
  lang: Lang;
  labels: Record<string, string>;
  defaultName: string;
  defaultPhone: string;
  itemCount: number;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState("BANKILY");

  const methods = [
    { value: "BANKILY", label: labels.bankily, color: "bg-emerald-500" },
    { value: "MASRVI", label: labels.masrvi, color: "bg-blue-500" },
    { value: "SEDAD", label: labels.sedad, color: "bg-violet-500" },
    { value: "VIREMENT", label: labels.virement, color: "bg-amber-500" },
  ];

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const res = await createOrder(fd);
      if (res && "error" in res && res.error === "login_required") {
        window.location.href = "/connexion?next=/commande";
      } else if (res && "error" in res) {
        setError(res.error);
      }
    });
  }

  const input =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-500 focus:outline-none bg-white";

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold mb-4">{labels.customerInfo}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-500">{labels.fullName} *</label>
            <input name="name" required defaultValue={defaultName} className={`mt-1 ${input}`} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">{labels.phone} *</label>
            <input name="phone" required type="tel" dir="ltr" defaultValue={defaultPhone} placeholder="+222 XX XX XX XX" className={`mt-1 ${input}`} />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500">{labels.city}</label>
            <input name="city" className={`mt-1 ${input}`} placeholder={lang === "ar" ? "نواكشوط" : "Nouakchott"} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-500">{labels.address} *</label>
            <input name="address" required className={`mt-1 ${input}`} />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-slate-500">{labels.notes}</label>
            <textarea name="notes" rows={2} className={`mt-1 ${input}`} />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold mb-4">{labels.paymentMethod}</h2>
        <input type="hidden" name="paymentMethod" value={method} />
        <div className="grid grid-cols-2 gap-3">
          {methods.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMethod(m.value)}
              className={`rounded-xl border-2 p-4 text-center font-bold transition ${
                method === m.value ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className={`mx-auto mb-2 block h-2.5 w-2.5 rounded-full ${m.color}`} />
              {m.label}
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate-400">
          {lang === "ar"
            ? "بعد تأكيد الطلب، ستظهر لك أرقام التحويل لإرسال الدفعة المقدمة."
            : "Après validation de la commande, les coordonnées de paiement s'afficheront pour envoyer l'acompte."}
        </p>
      </section>

      {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-brand-600 py-4 text-lg font-bold text-white shadow hover:bg-brand-700 disabled:opacity-60 transition"
      >
        {pending ? "…" : `${labels.placeOrder} (${itemCount})`}
      </button>

      {!defaultPhone && (
        <p className="text-center text-sm text-slate-400">
          <Link href="/connexion" className="text-brand-600 font-semibold">
            {labels.login}
          </Link>{" "}
          {lang === "ar" ? "لحفظ طلباتك" : "pour sauvegarder vos commandes"}
        </p>
      )}
    </form>
  );
}
