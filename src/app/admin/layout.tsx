import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { logout } from "@/app/actions";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/connexion");
  if (user.role !== "ADMIN") redirect("/");

  const lang = await getLang();
  const t = dict[lang];
  const ar = lang === "ar";
  const pendingPayments = await prisma.payment.count({
    where: { status: { in: ["PENDING", "ACOMPTE_SENT"] } },
  });
  const newSourcing = await prisma.sourcingRequest.count({ where: { status: "NEW" } });

  const links = [
    { href: "/admin", label: ar ? "لوحة القيادة" : "Tableau de bord" },
    { href: "/admin/produits", label: ar ? "المنتجات" : "Produits" },
    { href: "/admin/categories", label: ar ? "الفئات" : "Catégories" },
    { href: "/admin/commandes", label: `${ar ? "الطلبات" : "Commandes"}${pendingPayments ? ` (${pendingPayments})` : ""}` },
    { href: "/admin/taux", label: ar ? "أسعار الصرف" : "Taux de change" },
    { href: "/admin/sourcing", label: `${t.sourcing}${newSourcing ? ` (${newSourcing})` : ""}` },
    { href: "/admin/paiements", label: ar ? "الدفع" : "Paiements" },
    { href: "/admin/utilisateurs", label: ar ? "المستخدمون" : "Utilisateurs" },
    { href: "/", label: "← " + t.catalog },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-extrabold text-brand-800">
          ChahnShop <span className="text-brand-500">Admin</span>
        </h1>
        <div className="flex items-center gap-4">
          <nav className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-3 py-2 text-slate-600 hover:bg-white hover:text-brand-700 transition"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <form action={logout}>
            <button className="text-sm text-slate-400 hover:text-red-500">{t.logout}</button>
          </form>
        </div>
      </div>
      {children}
    </div>
  );
}
