import { prisma } from "@/lib/db";
import { getLang } from "@/lib/lang";
import { PaymentSettingsForm } from "@/components/admin/PaymentSettingsForm";

export const dynamic = "force-dynamic";

const KEYS = [
  "PAY_BANKILY_PHONE",
  "PAY_BANKILY_NOTE",
  "PAY_MASRVI_PHONE",
  "PAY_MASRVI_NOTE",
  "PAY_SEDAD_PHONE",
  "PAY_SEDAD_NOTE",
  "PAY_VIREMENT_RIB",
  "PAY_VIREMENT_BANK",
  "PAY_VIREMENT_NOTE",
];

export default async function AdminPayments() {
  const lang = await getLang();
  const ar = lang === "ar";
  const settings = await prisma.setting.findMany();
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));

  const groups = [
    { title: "Bankily", fields: [
      { key: "PAY_BANKILY_PHONE", label: ar ? "رقم الهاتف" : "Numéro / ID", placeholder: "+222 XX XX XX XX" },
      { key: "PAY_BANKILY_NOTE", label: ar ? "ملاحظة" : "Note affichée", placeholder: "Ex : envoyer au nom de…" },
    ]},
    { title: "Masrvi", fields: [
      { key: "PAY_MASRVI_PHONE", label: ar ? "رقم الهاتف" : "Numéro", placeholder: "+222 XX XX XX XX" },
      { key: "PAY_MASRVI_NOTE", label: ar ? "ملاحظة" : "Note affichée", placeholder: "" },
    ]},
    { title: "Sedad", fields: [
      { key: "PAY_SEDAD_PHONE", label: ar ? "رقم الهاتف" : "Numéro", placeholder: "+222 XX XX XX XX" },
      { key: "PAY_SEDAD_NOTE", label: ar ? "ملاحظة" : "Note affichée", placeholder: "" },
    ]},
    { title: ar ? "تحويل بنكي" : "Virement bancaire", fields: [
      { key: "PAY_VIREMENT_RIB", label: ar ? "الريب (RIB)" : "RIB / IBAN", placeholder: "MR00 …" },
      { key: "PAY_VIREMENT_BANK", label: ar ? "البنك" : "Banque", placeholder: "Ex : Banque Mauritanienne" },
      { key: "PAY_VIREMENT_NOTE", label: ar ? "ملاحظة" : "Note affichée", placeholder: "" },
    ]},
  ];

  return (
    <div className="max-w-2xl">
      <h2 className="font-bold mb-1">{ar ? "وسائل الدفع اليدوية" : "Paiements manuels"}</h2>
      <p className="text-sm text-slate-500 mb-6">
        {ar ? "تظهر هذه البيانات للزبون بعد تأكيد الطلب لإرسال الدفعة المقدمة." : "Ces coordonnées sont affichées au client après la commande pour envoyer l'acompte."}
      </p>
      <PaymentSettingsForm groups={groups} values={map} />
    </div>
  );
}
