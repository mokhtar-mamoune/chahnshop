import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";

export const dynamic = "force-dynamic";

const STATUS_COLORS: Record<string, string> = {
  PENDING_PAYMENT: "bg-slate-100 text-slate-600",
  PAYMENT_REVIEW: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  SOURCING: "bg-violet-100 text-violet-700",
  SHIPPED: "bg-cyan-100 text-cyan-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-600",
};

export default async function AdminOrders({
  searchParams,
}: {
  searchParams: { statut?: string; q?: string };
}) {
  const lang = await getLang();
  const ar = lang === "ar";

  const orders = await prisma.order.findMany({
    where: {
      ...(searchParams.statut ? { status: searchParams.statut as never } : {}),
      ...(searchParams.q
        ? {
            OR: [
              { orderNumber: { contains: searchParams.q, mode: "insensitive" } },
              { customerName: { contains: searchParams.q, mode: "insensitive" } },
              { phone: { contains: searchParams.q } },
            ],
          }
        : {}),
    },
    include: { items: { select: { qty: true } }, payments: { where: { status: { in: ["PENDING", "ACOMPTE_SENT"] } } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const statuses = ["PENDING_PAYMENT", "PAYMENT_REVIEW", "CONFIRMED", "SOURCING", "SHIPPED", "DELIVERED", "CANCELLED"];

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <form className="flex gap-2" method="get">
          <input
            name="q"
            defaultValue={searchParams.q ?? ""}
            placeholder={ar ? "بحث…" : "Rechercher…"}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm w-56"
          />
          <button className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white">OK</button>
        </form>
        <div className="flex flex-wrap gap-1">
          <Link
            href="/admin/commandes"
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${!searchParams.statut ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}
          >
            {ar ? "الكل" : "Tous"}
          </Link>
          {statuses.map((s) => (
            <Link
              key={s}
              href={`/admin/commandes?statut=${s}`}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${searchParams.statut === s ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              {s}
            </Link>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400">
              <th className="px-4 py-3 text-start font-medium">N°</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "الزبون" : "Client"}</th>
              <th className="px-4 py-3 text-end font-medium">{ar ? "المجموع" : "Total"}</th>
              <th className="px-4 py-3 text-end font-medium">{ar ? "العربون" : "Acompte"}</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "الحالة" : "Statut"}</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "الدفع" : "Paiement"}</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "التاريخ" : "Date"}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/commandes/${o.id}`} className="font-mono font-semibold text-brand-700 hover:underline" dir="ltr">
                    {o.orderNumber}
                  </Link>
                  {o.payments.length > 0 && (
                    <span className="ms-2 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                      📎
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium">{o.customerName}</p>
                  <p className="text-xs text-slate-400" dir="ltr">{o.phone}</p>
                </td>
                <td className="px-4 py-3 text-end font-semibold">{formatMru(o.totalMru, lang)}</td>
                <td className="px-4 py-3 text-end">{formatMru(o.depositMru, lang)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_COLORS[o.status] ?? "bg-slate-100"}`}>
                    {o.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-500">{o.paymentStatus}</td>
                <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                  {o.createdAt.toLocaleDateString(lang === "ar" ? "ar-MR" : "fr-MR")}
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-slate-400">—</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
