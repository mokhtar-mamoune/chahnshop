import Link from "next/link";
import { dict, type Lang } from "@/lib/i18n";

export function Footer({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const ar = lang === "ar";
  return (
    <footer className="mt-20 bg-gradient-to-b from-slate-900 to-slate-950 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xl font-black text-white">
            Chahn<span className="text-brand-400">Shop</span>
          </p>
          <p className="text-sm mt-2 text-slate-400">{t.tagline}</p>
          <p className="text-xs mt-4 text-slate-500">
            {ar ? "استيراد وتوريد من الصين" : "Import & sourcing depuis la Chine"}
          </p>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">{ar ? "المتجر" : "Boutique"}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/catalogue" className="hover:text-brand-400 transition">{t.catalog}</Link></li>
            <li><Link href="/sourcing" className="hover:text-brand-400 transition">{t.sourcing}</Link></li>
            <li><Link href="/suivi" className="hover:text-brand-400 transition">{t.track}</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">{ar ? "الحساب" : "Compte"}</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/connexion" className="hover:text-brand-400 transition">{t.login}</Link></li>
            <li><Link href="/compte" className="hover:text-brand-400 transition">{ar ? "حسابي" : "Mon compte"}</Link></li>
            <li><Link href="/panier" className="hover:text-brand-400 transition">{t.cart}</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">{ar ? "الدفع والتوصيل" : "Paiement & livraison"}</p>
          <ul className="space-y-2 text-sm">
            <li>Bankily · Masrvi · Sedad</li>
            <li>{ar ? "تحويل بنكي" : "Virement bancaire"}</li>
            <li>{ar ? "توصيل لكل الولايات" : "Livraison toutes wilayas"}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ChahnShop — {t.footerRights}</p>
          <p>{ar ? "الأسعار بالأوقية الموريتانية (MRU)" : "Prix en ouguiyas mauritaniens (MRU)"}</p>
        </div>
      </div>
    </footer>
  );
}
