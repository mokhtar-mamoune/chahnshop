import Link from "next/link";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const lang = await getLang();
  const ar = lang === "ar";

  const [orders, products, pendingPayments, sourcingNew, revenue] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.payment.count({ where: { status: { in: ["PENDING", "ACOMPTE_SENT"] } } }),
    prisma.sourcingRequest.count({ where: { status: "NEW" } }),
    prisma.order.aggregate({
      _sum: { totalMru: true },
      where: { status: { not: "CANCELLED" } },
    }),
  ]);

  const recentOrders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { items: { select: { qty: true } } },
  });

  const cards = [
    { label: ar ? "الطلبات" : "Commandes", value: orders, href: "/admin/commandes" },
    { label: ar ? "المنتجات" : "Produits", value: products, href: "/admin/produits" },
    { label: ar ? "مدفوعات معلقة" : "Paiements à valider", value: pendingPayments, href: "/admin/commandes" },
    { label: ar ? "طلبات توريد" : "Demandes sourcing", value: sourcingNew, href: "/admin/sourcing" },
    { label: ar ? "رقم الأعمال (أوقية)" : "CA total (MRU)", value: formatMru(revenue._sum.totalMru ?? 0, lang), href: "/admin/commandes" },
  ];

  return (
    <div>
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand-400 transition">
            <p className="text-xs text-slate-400">{c.label}</p>
            <p className="mt-1 text-xl font-extrabold text-brand-800">{c.value}</p>
          </Link>
        ))}
      </div>

      {/* Modules de gestion */}
      <h2 className="mt-8 font-bold">{ar ? "إدارة المتجر" : "Gestion de la boutique"}</h2>
      <div className="mt-3 grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { href: "/admin/produits", label: ar ? "المنتجات" : "Produits", desc: ar ? "إضافة / تعديل / supprimer" : "Ajouter, modifier, supprimer" },
          { href: "/admin/commandes", label: ar ? "الطلبات" : "Commandes", desc: ar ? "متابعة وتوصيل" : "Suivi & livraison" },
          { href: "/admin/paiements", label: ar ? "المدفوعات" : "Paiements", desc: ar ? "بيانات التحويل" : "Coordonnées de paiement" },
          { href: "/admin/taux", label: ar ? "الصرف" : "Taux de change", desc: "CNY / USD → MRU" },
          { href: "/admin/sourcing", label: ar ? "التوريد" : "Sourcing", desc: ar ? "عروض الأسعار" : "Devis sur mesure" },
          { href: "/admin/utilisateurs", label: ar ? "المستخدمون" : "Utilisateurs", desc: ar ? "الأدوار" : "Rôles & accès" },
        ].map((m) => (
          <Link key={m.href} href={m.href} className="rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand-400 hover:shadow-sm transition">
            <p className="font-bold text-sm text-brand-800">{m.label}</p>
            <p className="mt-1 text-xs text-slate-400">{m.desc}</p>
          </Link>
        ))}
      </div>

      <h2 className="mt-8 font-bold">{ar ? "آخر الطلبات" : "Dernières commandes"}</h2>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-start text-xs text-slate-400">
              <th className="px-4 py-3 text-start font-medium">N°</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "الزبون" : "Client"}</th>
              <th className="px-4 py-3 text-end font-medium">{ar ? "المجموع" : "Total"}</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "الحالة" : "Statut"}</th>
              <th className="px-4 py-3 text-start font-medium">{ar ? "التاريخ" : "Date"}</th>
            </tr>
          </thead>
          <tbody>
            {recentOrders.map((o) => (
              <tr key={o.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/commandes/${o.id}`} className="font-mono font-semibold text-brand-700 hover:underline" dir="ltr">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="px-4 py-3">{o.customerName}</td>
                <td className="px-4 py-3 text-end font-semibold">{formatMru(o.totalMru, lang)}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold">{o.status}</span>
                </td>
                <td className="px-4 py-3 text-xs text-slate-400">
                  {o.createdAt.toLocaleDateString(lang === "ar" ? "ar-MR" : "fr-MR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
