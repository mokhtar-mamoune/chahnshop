import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";
import { logout } from "@/app/actions";

export const dynamic = "force-dynamic";

const STATUS_ORDER = [
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "CONFIRMED",
  "SOURCING",
  "SHIPPED",
  "DELIVERED",
] as const;

const STATUS_COLOR: Record<string, string> = {
  PENDING_PAYMENT: "bg-slate-100 text-slate-600",
  PAYMENT_REVIEW: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-blue-100 text-blue-700",
  SOURCING: "bg-violet-100 text-violet-700",
  SHIPPED: "bg-cyan-100 text-cyan-700",
  DELIVERED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-100 text-red-600",
};

export default async function AccountPage() {
  const lang = await getLang();
  const t = dict[lang];
  const ar = lang === "ar";
  const user = await getSessionUser();
  if (!user) redirect("/connexion?next=/compte");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: { select: { qty: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{ar ? "حسابي" : "Mon compte"}</h1>
          <p className="text-sm text-slate-500 mt-1" dir="ltr">
            {user.email ?? user.phone}
            {user.name && <span className="ms-2">· {user.name}</span>}
          </p>
        </div>
        <form action={logout}>
          <button className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:border-red-300 hover:text-red-500">
            {t.logout}
          </button>
        </form>
      </div>

      <h2 className="mt-8 font-bold">{ar ? "طلباتي" : "Mes commandes"} ({orders.length})</h2>

      {orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-slate-400">{ar ? "لا توجد طلبات بعد" : "Aucune commande pour le moment"}</p>
          <Link href="/catalogue" className="mt-4 inline-block rounded-xl bg-brand-600 px-6 py-3 font-bold text-white">
            {t.catalog}
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {orders.map((o) => {
            const idx = STATUS_ORDER.indexOf(o.status as (typeof STATUS_ORDER)[number]);
            const pct = o.status === "CANCELLED" ? 0 : Math.round(((idx + 1) / STATUS_ORDER.length) * 100);
            return (
              <Link
                key={o.id}
                href={`/commande/${o.orderNumber}`}
                className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-brand-300 transition"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono font-bold text-sm" dir="ltr">{o.orderNumber}</p>
                    <p className="text-xs text-slate-400">
                      {o.createdAt.toLocaleDateString(lang === "ar" ? "ar-MR" : "fr-MR")} · {o.items.reduce((s, i) => s + i.qty, 0)} {ar ? "قطعة" : "articles"}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="font-bold text-brand-700">{formatMru(o.totalMru, lang)}</p>
                    <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_COLOR[o.status] ?? "bg-slate-100"}`}>
                      {t.steps[o.status as keyof typeof t.steps] ?? o.status}
                    </span>
                  </div>
                </div>
                {/* barre de progression */}
                {o.status !== "CANCELLED" && (
                  <div className="mt-3 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
