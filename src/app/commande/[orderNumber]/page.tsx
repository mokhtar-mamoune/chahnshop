import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";
import { PaymentProofForm } from "@/components/PaymentProofForm";
import { OrderSteps } from "@/components/OrderSteps";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

const STATUS_ORDER = [
  "PENDING_PAYMENT",
  "PAYMENT_REVIEW",
  "CONFIRMED",
  "SOURCING",
  "SHIPPED",
  "DELIVERED",
] as const;

const METHOD_LABEL: Record<string, string> = {
  BANKILY: "Bankily",
  MASRVI: "Masrvi",
  SEDAD: "Sedad",
  VIREMENT: "Virement",
};

export async function generateMetadata({ params }: { params: Promise<{ orderNumber: string }> }): Promise<Metadata> {
  const { orderNumber } = await params;
  return { title: `Commande ${orderNumber} — ChahnShop` };
}

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const lang = await getLang();
  const t = dict[lang];
  const { orderNumber } = await params;

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payments: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const settings = await prisma.setting.findMany();
  const s = (k: string) => settings.find((x) => x.key === k)?.value ?? "";

  const stepIndex = STATUS_ORDER.indexOf(order.status as (typeof STATUS_ORDER)[number]);
  const payment = order.payments[0];

  const payInstructions: Record<string, { phone: string; name: string; note: string }> = {
    BANKILY: { phone: s("PAY_BANKILY_PHONE"), name: "ChahnShop (Bankily)", note: s("PAY_BANKILY_NOTE") },
    MASRVI: { phone: s("PAY_MASRVI_PHONE"), name: "ChahnShop (Masrvi)", note: s("PAY_MASRVI_NOTE") },
    SEDAD: { phone: s("PAY_SEDAD_PHONE"), name: "ChahnShop (Sedad)", note: s("PAY_SEDAD_NOTE") },
    VIREMENT: { phone: s("PAY_VIREMENT_RIB"), name: s("PAY_VIREMENT_BANK"), note: s("PAY_VIREMENT_NOTE") },
  };
  const instr = payInstructions[order.paymentMethod ?? "BANKILY"] ?? payInstructions.BANKILY;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="rounded-2xl bg-brand-600 text-white p-6 sm:p-8 text-center">
        <p className="text-brand-100 text-sm">{t.orderPlaced}</p>
        <p className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-wide" dir="ltr">
          {order.orderNumber}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold mb-4">{t.orderStatus}</h2>
        <OrderSteps
          labels={STATUS_ORDER.map((s) => t.steps[s])}
          current={Math.max(0, stepIndex)}
          cancelled={order.status === "CANCELLED"}
          cancelledLabel={t.steps.CANCELLED}
        />
        <p className="mt-4 text-sm text-slate-500">
          {t.paymentStatus[order.paymentStatus as keyof typeof t.paymentStatus]}
        </p>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {/* Détail */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="font-bold mb-3">{t.orderSummary}</h2>
          <ul className="space-y-2 text-sm">
            {order.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span className="truncate">
                  {lang === "ar" ? i.nameAr : i.nameFr} × {i.qty}
                </span>
                <span className="font-semibold shrink-0">{formatMru(i.lineTotalMru, lang)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">{t.subtotal}</dt><dd>{formatMru(order.subtotalMru, lang)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">{t.shipping}</dt><dd>{formatMru(order.shippingMru, lang)}</dd></div>
            <div className="flex justify-between font-bold"><dt>{t.total}</dt><dd className="text-brand-700">{formatMru(order.totalMru, lang)}</dd></div>
            <div className="flex justify-between text-brand-700 font-semibold">
              <dt>{t.deposit} ({order.depositPct}%)</dt>
              <dd>{formatMru(order.depositMru, lang)}</dd>
            </div>
            <div className="flex justify-between text-slate-500">
              <dt>{t.balance}</dt>
              <dd>{formatMru(order.balanceMru, lang)}</dd>
            </div>
          </dl>
        </div>

        {/* Paiement */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold mb-1">{t.paymentMethod} : {METHOD_LABEL[order.paymentMethod ?? ""] ?? order.paymentMethod}</h2>
            <p className="text-sm text-slate-500">{instr.name}</p>
            <p className="mt-3 text-lg font-extrabold" dir="ltr">{instr.phone || "—"}</p>
            {instr.note && <p className="mt-1 text-xs text-slate-400">{instr.note}</p>}
            <p className="mt-3 text-sm font-semibold text-brand-700">
              {t.deposit} : {formatMru(order.depositMru, lang)}
            </p>
          </div>

          {payment?.proofUrl ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="font-semibold text-emerald-800">✓ {t.proofSent}</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={payment.proofUrl} alt="proof" className="mt-3 max-h-48 rounded-lg border" />
            </div>
          ) : order.status === "PENDING_PAYMENT" || order.status === "PAYMENT_REVIEW" ? (
            <PaymentProofForm orderNumber={order.orderNumber} labels={{ upload: t.uploadProof, proof: t.paymentProof, senderPhone: t.phone, reference: "Référence (optionnel)", submit: lang === "ar" ? "إرسال" : "Envoyer" }} />
          ) : null}

          <div className="flex gap-3">
            <Link
              href={`/facture/${order.orderNumber}`}
              className="flex-1 rounded-xl border border-slate-200 bg-white py-3 text-center font-semibold text-slate-600 hover:border-brand-400"
            >
              {t.invoice}
            </Link>
            <Link
              href="/catalogue"
              className="flex-1 rounded-xl bg-brand-600 py-3 text-center font-bold text-white hover:bg-brand-700"
            >
              {t.continueShopping}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
