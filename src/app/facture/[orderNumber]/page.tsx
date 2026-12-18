import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { dict } from "@/lib/i18n";
import { formatMru } from "@/lib/money";
import { PrintButton } from "@/components/PrintButton";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function InvoicePage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const lang = await getLang();
  const t = dict[lang];
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payments: true },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 print:px-0 print:py-0">
      <div className="no-print mb-4 flex justify-end gap-3">
        <button
          onClick={undefined}
          className="hidden"
        />
        <Link
          href="/suivi"
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold"
        >
          ← {t.track}
        </Link>
        <PrintButton label={t.print} />
      </div>

      <InvoiceDoc order={order} lang={lang} />
    </div>
  );
}

// composant serveur séparé pour garder la page simple
import type { Order, OrderItem, Payment } from "@prisma/client";

function InvoiceDoc({
  order,
  lang,
}: {
  order: Order & { items: OrderItem[]; payments: Payment[] };
  lang: "fr" | "ar";
}) {
  const t = dict[lang];
  const date = new Intl.DateTimeFormat(lang === "ar" ? "ar-MR" : "fr-MR", {
    dateStyle: "long",
  }).format(order.createdAt);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 print:border-0 print:rounded-none">
      <div className="flex items-start justify-between border-b-2 border-brand-600 pb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-brand-700">ChahnShop</h1>
          <p className="text-sm text-slate-500">{t.tagline}</p>
        </div>
        <div className="text-end">
          <h2 className="text-xl font-bold">{t.invoice}</h2>
          <p className="font-mono font-bold" dir="ltr">{order.orderNumber}</p>
          <p className="text-sm text-slate-500">{date}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-400">{t.customerInfo}</p>
          <p className="mt-1 font-semibold">{order.customerName}</p>
          <p className="text-sm" dir="ltr">{order.phone}</p>
          <p className="text-sm">{order.address}{order.city ? `, ${order.city}` : ""}</p>
        </div>
        <div className="text-end">
          <p className="text-xs font-semibold uppercase text-slate-400">{t.paymentMethod}</p>
          <p className="mt-1 font-semibold">{order.paymentMethod}</p>
          <p className="text-sm text-slate-500">{t.paymentStatus[order.paymentStatus as keyof typeof t.paymentStatus]}</p>
        </div>
      </div>

      <table className="mt-8 w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-start text-slate-400">
            <th className="py-2 text-start font-medium">{t.catalog}</th>
            <th className="py-2 text-end font-medium">{t.qty}</th>
            <th className="py-2 text-end font-medium">{t.unitPrice}</th>
            <th className="py-2 text-end font-medium">{t.price}</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i) => (
            <tr key={i.id} className="border-b border-slate-100">
              <td className="py-3">{lang === "ar" ? i.nameAr : i.nameFr}</td>
              <td className="py-3 text-end">{i.qty}</td>
              <td className="py-3 text-end">{formatMru(i.unitPriceMru, lang)}</td>
              <td className="py-3 text-end font-semibold">{formatMru(i.lineTotalMru, lang)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 flex justify-end">
        <dl className="w-64 space-y-1.5 text-sm">
          <div className="flex justify-between"><dt className="text-slate-500">{t.subtotal}</dt><dd>{formatMru(order.subtotalMru, lang)}</dd></div>
          <div className="flex justify-between"><dt className="text-slate-500">{t.shipping}</dt><dd>{formatMru(order.shippingMru, lang)}</dd></div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"><dt>{t.total}</dt><dd className="text-brand-700">{formatMru(order.totalMru, lang)}</dd></div>
          <div className="flex justify-between font-semibold text-brand-700"><dt>{t.deposit}</dt><dd>{formatMru(order.depositMru, lang)}</dd></div>
          <div className="flex justify-between text-slate-500"><dt>{t.balance}</dt><dd>{formatMru(order.balanceMru, lang)}</dd></div>
        </dl>
      </div>

      <p className="mt-8 text-center text-xs text-slate-400">
        ChahnShop — {t.madeIn} — {t.footerRights}
      </p>
    </div>
  );
}
