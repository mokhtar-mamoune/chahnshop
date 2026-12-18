import { prisma } from "@/lib/db";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { normalizePhone } from "@/lib/auth";
import { formatMru } from "@/lib/money";
import Link from "next/link";
import type { OrderStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

const STATUS_ORDER = [
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "CONFIRMED",
  "SOURCING",
  "SHIPPED",
  "DELIVERED",
] as const;

export default async function SuiviPage({
  searchParams,
}: {
  searchParams: Promise<{ numero?: string; telephone?: string }>;
}) {
  const lang = await getLang();
  const t = dict[lang];
  const { numero, telephone } = await searchParams;

  let order = null;
  if (numero) {
    order = await prisma.order.findUnique({
      where: { orderNumber: numero.trim().toUpperCase() },
      include: { items: true },
    });
    if (order && telephone && normalizePhone(telephone) !== order.phone) {
      order = null;
    }
  }

  const stepIndex = order
    ? STATUS_ORDER.indexOf(order.status as OrderStatus & (typeof STATUS_ORDER)[number])
    : -1;

  return (
    <div className="mx-auto max-w-xl px-4 py-10">
      <h1 className="text-2xl font-bold text-center">{t.track}</h1>

      <form className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-5" method="get">
        <div>
          <label className="text-xs font-semibold text-slate-500">{t.orderNumber}</label>
          <input
            name="numero"
            dir="ltr"
            defaultValue={numero ?? ""}
            placeholder="CS-20261113-1234"
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">{t.phone}</label>
          <input
            name="telephone"
            type="tel"
            dir="ltr"
            defaultValue={telephone ?? ""}
            placeholder="+222 XX XX XX XX"
            className="mt-1 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"
          />
        </div>
        <button className="rounded-xl bg-brand-600 py-3 font-bold text-white hover:bg-brand-700">
          {lang === "ar" ? "بحث" : "Rechercher"}
        </button>
      </form>

      {numero && !order && (
        <p className="mt-6 text-center text-sm text-red-500">
          {lang === "ar" ? "لم يتم العثور على الطلب" : "Commande introuvable"}
        </p>
      )}

      {order && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">{t.orderNumber}</p>
              <p className="font-bold" dir="ltr">{order.orderNumber}</p>
            </div>
            <div className="text-end">
              <p className="text-xs text-slate-400">{t.total}</p>
              <p className="font-bold text-brand-700">{formatMru(order.totalMru, lang)}</p>
            </div>
          </div>

          <ol className="mt-6 space-y-3">
            {STATUS_ORDER.map((s, i) => {
              const done = order.status === "CANCELLED" ? false : i <= stepIndex;
              const active = i === stepIndex && order.status !== "CANCELLED";
              return (
                <li key={s} className="flex items-center gap-3">
                  <span
                    className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                      done ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-400"
                    } ${active ? "ring-4 ring-brand-100" : ""}`}
                  >
                    {done ? "✓" : i + 1}
                  </span>
                  <span className={`text-sm ${done ? "font-semibold" : "text-slate-400"}`}>
                    {t.steps[s]}
                  </span>
                </li>
              );
            })}
            {order.status === "CANCELLED" && (
              <li className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-red-500 text-xs font-bold text-white">✕</span>
                <span className="text-sm font-semibold text-red-600">{t.steps.CANCELLED}</span>
              </li>
            )}
          </ol>

          <div className="mt-5 border-t border-slate-100 pt-4 text-sm space-y-1">
            <p><span className="text-slate-400">{t.customerInfo} : </span>{order.customerName}</p>
            <p><span className="text-slate-400">{lang === "ar" ? "الدفع" : "Paiement"} : </span>{t.paymentStatus[order.paymentStatus as keyof typeof t.paymentStatus]}</p>
          </div>

          <Link
            href={`/commande/${order.orderNumber}`}
            className="mt-5 block rounded-xl bg-brand-600 py-3 text-center font-bold text-white hover:bg-brand-700"
          >
            {t.invoice} / {t.paymentProof}
          </Link>
        </div>
      )}
    </div>
  );
}
