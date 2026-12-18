import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { getRates } from "@/lib/money";
import { RateForm } from "@/components/admin/RateForm";

export const dynamic = "force-dynamic";

export default async function AdminRates() {
  const lang = await getLang();
  const ar = lang === "ar";
  const rates = await getRates();
  const history = await prisma.exchangeRate.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    <div className="max-w-lg space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="font-bold mb-1">{ar ? "أسعار الصرف" : "Taux de change"}</h2>
        <p className="text-sm text-slate-500 mb-5">
          {ar ? "1 وحدة من العملة = عدد الأوقية الموريتانية" : "1 unité de devise = nombre d'ouguiyas mauritaniens (MRU)"}
        </p>
        <div className="space-y-4">
          <RateForm currency="CNY" current={rates.CNY} label="CNY (Yuan chinois)" />
          <RateForm currency="USD" current={rates.USD} label="USD (Dollar)" />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="font-bold mb-3 text-sm">{ar ? "السجل" : "Historique"}</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-xs text-slate-400">
              <th className="py-2 text-start font-medium">Devise</th>
              <th className="py-2 text-end font-medium">1 = MRU</th>
              <th className="py-2 text-end font-medium">{ar ? "آخر تحديث" : "Modifié le"}</th>
            </tr>
          </thead>
          <tbody>
            {history.map((r) => (
              <tr key={r.id} className="border-b border-slate-50 last:border-0">
                <td className="py-2 font-semibold">{r.currency}</td>
                <td className="py-2 text-end font-bold text-brand-700">{r.rate}</td>
                <td className="py-2 text-end text-xs text-slate-400">
                  {r.updatedAt.toLocaleString(lang === "ar" ? "ar-MR" : "fr-FR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
