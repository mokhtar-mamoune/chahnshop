import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { formatMru } from "@/lib/money";
import { SourcingQuoteForm } from "@/components/admin/SourcingQuoteForm";
import { SourcingDeleteButton } from "@/components/admin/SourcingDeleteButton";

export const dynamic = "force-dynamic";

export default async function AdminSourcing() {
  const lang = await getLang();
  const ar = lang === "ar";

  const requests = await prisma.sourcingRequest.findMany({
    orderBy: { createdAt: "desc" },
    include: { user: true },
  });

  return (
    <div className="space-y-4">
      {requests.length === 0 && <p className="text-slate-400">—</p>}
      {requests.map((r) => (
        <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-bold">{r.productName}</p>
              <p className="text-sm text-slate-500">
                {r.name} · <span dir="ltr">{r.phone}</span>
                {r.user && <span className="ms-2 rounded bg-brand-50 px-1.5 py-0.5 text-[10px] font-bold text-brand-700">compte</span>}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {r.createdAt.toLocaleString(lang === "ar" ? "ar-MR" : "fr-FR")}
                {r.quantity && <> · {ar ? "الكمية" : "Qté"}: {r.quantity}</>}
                {r.deadline && <> · {ar ? "المدة" : "Délai"}: {r.deadline}</>}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${
              r.status === "NEW" ? "bg-amber-100 text-amber-700" :
              r.status === "ACCEPTED" ? "bg-emerald-100 text-emerald-700" :
              r.status === "QUOTED" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
            }`}>
              {r.status}
            </span>
              <SourcingDeleteButton id={r.id} label={ar ? "حذف" : "Suppr."} />
            </div>
          </div>

          {r.description && <p className="mt-3 text-sm text-slate-600 whitespace-pre-line">{r.description}</p>}
          {r.budgetMru && <p className="mt-2 text-sm font-semibold">{ar ? "الميزانية" : "Budget"} : {formatMru(r.budgetMru, lang)}</p>}
          {r.quoteMru && (
            <p className="mt-2 text-sm text-emerald-700 font-semibold">
              {ar ? "عرض السعر" : "Devis"} : {formatMru(r.quoteMru, lang)}
              {r.quoteNote && <span className="font-normal text-slate-500"> — {r.quoteNote}</span>}
            </p>
          )}

          {r.status === "NEW" || r.status === "QUOTED" ? (
            <SourcingQuoteForm id={r.id} currentQuote={r.quoteMru} currentNote={r.quoteNote ?? ""} labels={{ quote: ar ? "عرض سعر (أوقية)" : "Devis (MRU)", note: ar ? "ملاحظة" : "Note", send: ar ? "إرسال" : "Envoyer", accept: ar ? "قبول العميل" : "Marquer accepté" }} />
          ) : null}
        </div>
      ))}
    </div>
  );
}
