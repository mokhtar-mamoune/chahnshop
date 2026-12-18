import { redirect } from "next/navigation";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getSessionUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const lang = await getLang();
  const t = dict[lang];
  const { next } = await searchParams;

  // Déjà connecté : admin → espace de gestion, client → destination demandée
  const user = await getSessionUser();
  if (user) {
    redirect(next || (user.role === "ADMIN" ? "/admin" : "/"));
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-xl font-bold text-center">{lang === "ar" ? "تسجيل الدخول" : "Connexion"}</h1>
        <LoginForm
          lang={lang}
          labels={{ verify: lang === "ar" ? "دخول" : "Se connecter" }}
          next={next}
        />
      </div>
    </div>
  );
}
