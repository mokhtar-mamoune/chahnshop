import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCart } from "@/lib/auth";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getRates, formatMru, unitPriceForQty } from "@/lib/money";
import { CartItemRow } from "@/components/CartItemRow";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const lang = await getLang();
  const t = dict[lang];
  const cart = await getCart();
  const rates = await getRates();

  const lines = cart.items.map((item) => {
    const unitCny = unitPriceForQty(item.product.tiers, item.product.basePriceCny, item.qty);
    const unitMru = unitCny * rates.CNY;
    return { item, unitMru, lineTotal: unitMru * item.qty };
  });
  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const shipping = subtotal >= 500000 ? 0 : 15000;
  const total = subtotal + shipping;
  const deposit = Math.round(total * 0.3);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">{t.cart}</h1>

      {cart.items.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-lg text-slate-400">{t.emptyCart}</p>
          <Link
            href="/catalogue"
            className="mt-4 inline-block rounded-xl bg-brand-600 px-6 py-3 font-bold text-white hover:bg-brand-700"
          >
            {t.continueShopping}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="space-y-3">
            {lines.map(({ item, unitMru, lineTotal }) => (
              <CartItemRow
                key={item.id}
                itemId={item.id}
                name={lang === "ar" ? item.product.nameAr : item.product.nameFr}
                unit={item.product.unit}
                qty={item.qty}
                moq={item.product.moq}
                unitPrice={formatMru(unitMru, lang)}
                lineTotal={formatMru(lineTotal, lang)}
                imageUrl={item.product.imageUrl}
              />
            ))}
          </div>

          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-20">
            <h2 className="font-bold">{t.orderSummary}</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">{t.subtotal}</dt>
                <dd className="font-semibold">{formatMru(subtotal, lang)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">{t.shipping}</dt>
                <dd className="font-semibold">{shipping === 0 ? "—" : formatMru(shipping, lang)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-2 text-base">
                <dt className="font-bold">{t.total}</dt>
                <dd className="font-extrabold text-brand-700">{formatMru(total, lang)}</dd>
              </div>
              <div className="flex justify-between text-brand-700">
                <dt>{t.deposit} (30%)</dt>
                <dd className="font-bold">{formatMru(deposit, lang)}</dd>
              </div>
              <div className="flex justify-between text-slate-500">
                <dt>{t.balance}</dt>
                <dd>{formatMru(total - deposit, lang)}</dd>
              </div>
            </dl>
            <Link
              href="/commande"
              className="mt-5 block rounded-xl bg-brand-600 py-3.5 text-center font-bold text-white hover:bg-brand-700 transition"
            >
              {t.checkout} →
            </Link>
            <p className="mt-3 text-center text-xs text-slate-400">{t.currencyNote}</p>
          </aside>
        </div>
      )}
    </div>
  );
}
