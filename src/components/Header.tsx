import Link from "next/link";
import { getSessionUser } from "@/lib/auth";
import { getCart } from "@/lib/auth";
import { dict, type Lang } from "@/lib/i18n";
import { LangSwitcher } from "./LangSwitcher";
import { logout } from "@/app/actions";

export async function Header({ lang }: { lang: Lang }) {
  const t = dict[lang];
  const user = await getSessionUser();
  const cart = await getCart();
  const cartCount = cart.items.reduce((s, i) => s + i.qty, 0);

  const nav = [
    { href: "/catalogue", label: t.catalog },
    { href: "/sourcing", label: t.sourcing },
    { href: "/suivi", label: t.track },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-14 items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white font-black text-sm shadow-md shadow-brand-500/30">C</span>
            <span className="font-bold text-brand-900 text-lg leading-tight">
              Chahn<span className="text-brand-500">Shop</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-600">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="hover:text-brand-600 transition">
                {n.label}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link href="/admin" className="hover:text-brand-600 transition text-brand-700 font-semibold">
                {t.admin}
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <LangSwitcher lang={lang} />
            <Link
              href="/panier"
              className="relative grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100"
              aria-label={t.cart}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.3 2.3c-.6.6-.2 1.7.7 1.7H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -end-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
            {user ? (
              <>
                <Link href="/compte" className="hidden sm:block text-sm font-semibold text-slate-600 hover:text-brand-600 px-2">
                  {lang === "ar" ? "حسابي" : "Mon compte"}
                </Link>
                <form action={logout}>
                  <button className="hidden sm:block text-sm text-slate-500 hover:text-brand-600 px-2">
                    {t.logout}
                  </button>
                </form>
              </>
            ) : (
              <Link href="/connexion" className="text-sm font-semibold text-brand-700 hover:text-brand-600 px-2">
                {t.login}
              </Link>
            )}
          </div>
        </div>

        {/* nav mobile */}
        <nav className="md:hidden flex gap-4 overflow-x-auto no-scrollbar pb-2 text-sm font-medium text-slate-600">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="whitespace-nowrap hover:text-brand-600">
              {n.label}
            </Link>
          ))}
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="whitespace-nowrap text-brand-700 font-semibold">
              {t.admin}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
