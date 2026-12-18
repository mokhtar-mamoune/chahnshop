import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { SourcingForm } from "@/components/SourcingForm";

export const dynamic = "force-dynamic";

export default async function SourcingPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  const lang = await getLang();
  const t = dict[lang];
  const { ok } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-bold">{t.sourcing}</h1>
        <p className="mt-2 text-slate-500">{t.sourcingDesc}</p>
      </div>

      {ok && (
        <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-center font-semibold text-emerald-800">
          ✓ {t.requestSent}
        </div>
      )}

      <SourcingForm
        lang={lang}
        labels={{
          name: t.fullName,
          phone: t.phone,
          productWanted: t.productWanted,
          description: t.notes,
          quantity: t.quantity,
          budget: t.budget,
          deadline: t.deadline,
          submit: t.submitRequest,
        }}
      />
    </div>
  );
}
