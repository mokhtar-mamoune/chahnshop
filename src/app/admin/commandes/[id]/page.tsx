import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";
import { AdminPaymentActions, AdminStatusSelect } from "@/components/admin/OrderAdminActions";
import { OrderDeleteButton } from "@/components/admin/OrderDeleteButton";

export const dynamic = "force-dynamic";

const STATUSES = ["PENDING_PAYMENT", "PAYMENT_REVIEW", "CONFIRMED", "SOURCING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
const PAY_STATUSES = ["PENDING", "ACOMPTE_SENT", "ACOMPTE_VALIDATED", "PAID", "REJECTED"] as const;

export default async function AdminOrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const lang = await getLang();
  const ar = lang === "ar";
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: true,
      payments: { orderBy: { createdAt: "desc" } },
      user: true,
    },
  });
  if (!order) notFound();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin/commandes" className="text-sm text-slate-400 hover:text-brand-600">← {ar ? "الطلبات" : "Commandes"}</Link>
          <h1 className="text-xl font-extrabold font-mono" dir="ltr">{order.orderNumber}</h1>
          <p className="text-sm text-slate-500">
            {order.createdAt.toLocaleString(lang === "ar" ? "ar-MR" : "fr-FR")}
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href={`/facture/${order.orderNumber}`}
            target="_blank"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold"
          >
            {ar ? "الفاتورة" : "Facture"} ↗
          </Link>
          <Link
            href={`/commande/${order.orderNumber}`}
            target="_blank"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold"
          >
            {ar ? "صفحة العميل" : "Vue client"} ↗
          </Link>
          {["CANCELLED", "DELIVERED"].includes(order.status) && (
            <OrderDeleteButton orderId={order.id} label={ar ? "حذف" : "Supprimer"} />
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Client + statut */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold mb-3">{ar ? "الزبون" : "Client"}</h2>
            <dl className="text-sm space-y-1.5">
              <div className="flex justify-between"><dt className="text-slate-400">{ar ? "الاسم" : "Nom"}</dt><dd className="font-semibold">{order.customerName}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">{ar ? "الهاتف" : "Tél"}</dt><dd className="font-semibold" dir="ltr">{order.phone}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-400">{ar ? "المدينة" : "Ville"}</dt><dd>{order.city ?? "—"}</dd></div>
              <div><dt className="text-slate-400">{ar ? "العنوان" : "Adresse"}</dt><dd className="mt-0.5">{order.address}</dd></div>
              {order.notes && <div><dt className="text-slate-400">{ar ? "ملاحظات" : "Notes"}</dt><dd className="mt-0.5">{order.notes}</dd></div>}
            </dl>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="font-bold">{ar ? "الحالة" : "Statut"}</h2>
            <AdminStatusSelect orderId={order.id} current={order.status} statuses={STATUSES} />
            <AdminStatusSelect orderId={order.id} current={order.paymentStatus} statuses={PAY_STATUSES} field="payment" />
          </div>
        </div>

        {/* Articles */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <h2 className="font-bold mb-3">{ar ? "المنتجات" : "Articles"}</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-400">
                <th className="py-2 text-start font-medium">{ar ? "المنتج" : "Produit"}</th>
                <th className="py-2 text-end font-medium">{ar ? "الكمية" : "Qté"}</th>
                <th className="py-2 text-end font-medium">{ar ? "سعر الوحدة" : "PU"}</th>
                <th className="py-2 text-end font-medium">{ar ? "المجموع" : "Total"}</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id} className="border-b border-slate-50 last:border-0">
                  <td className="py-2.5">{ar ? i.nameAr : i.nameFr}</td>
                  <td className="py-2.5 text-end">{i.qty}</td>
                  <td className="py-2.5 text-end">{formatMru(i.unitPriceMru, lang)}</td>
                  <td className="py-2.5 text-end font-semibold">{formatMru(i.lineTotalMru, lang)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-sm ml-auto w-56">
            <div className="flex justify-between"><dt className="text-slate-400">{ar ? "المجموع الفرعي" : "Sous-total"}</dt><dd>{formatMru(order.subtotalMru, lang)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-400">{ar ? "التوصيل" : "Livraison"}</dt><dd>{formatMru(order.shippingMru, lang)}</dd></div>
            <div className="flex justify-between font-bold text-base"><dt>{ar ? "الإجمالي" : "Total"}</dt><dd className="text-brand-700">{formatMru(order.totalMru, lang)}</dd></div>
            <div className="flex justify-between font-semibold text-brand-700"><dt>{ar ? "العربون" : "Acompte"} ({order.depositPct}%)</dt><dd>{formatMru(order.depositMru, lang)}</dd></div>
            <div className="flex justify-between text-slate-500"><dt>{ar ? "الرصيد" : "Solde"}</dt><dd>{formatMru(order.balanceMru, lang)}</dd></div>
          </dl>
        </div>
      </div>

      {/* Paiements */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold mb-3">{ar ? "المدفوعات" : "Paiements"} ({order.payments.length})</h2>
        {order.payments.length === 0 && <p className="text-sm text-slate-400">—</p>}
        <div className="space-y-4">
          {order.payments.map((p) => (
            <div key={p.id} className="flex flex-col sm:flex-row gap-4 rounded-xl border border-slate-100 p-4">
              {p.proofUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <a href={p.proofUrl} target="_blank" rel="noreferrer" className="shrink-0">
                  <img src={p.proofUrl} alt="preuve" className="h-32 w-32 rounded-lg border object-cover hover:opacity-80" />
                </a>
              )}
              <div className="flex-1 text-sm space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold">{formatMru(p.amountMru, lang)}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold">{p.method}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    p.status === "ACOMPTE_VALIDATED" || p.status === "PAID" ? "bg-emerald-100 text-emerald-700" :
                    p.status === "REJECTED" ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-700"
                  }`}>
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  {p.createdAt.toLocaleString(lang === "ar" ? "ar-MR" : "fr-FR")}
                  {p.senderPhone && <> · {ar ? "من" : "de"} <span dir="ltr">{p.senderPhone}</span></>}
                  {p.reference && <> · ref: <span dir="ltr">{p.reference}</span></>}
                </p>
                {p.note && <p className="text-xs text-slate-500 italic">« {p.note} »</p>}
                {(p.status === "PENDING" || p.status === "ACOMPTE_SENT") && (
                  <AdminPaymentActions paymentId={p.id} approveLabel={ar ? "قبول" : "Valider"} rejectLabel={ar ? "رفض" : "Rejeter"} />
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
