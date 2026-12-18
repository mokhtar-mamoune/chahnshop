"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { passwordAuth } from "@/app/actions";
import type { Lang } from "@/lib/i18n";

export function LoginForm({
  lang,
  labels,
  next,
}: {
  lang: Lang;
  labels: Record<string, string>;
  next?: string;
}) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  const input =
    "w-full rounded-xl border border-slate-200 px-4 py-3 text-sm focus:border-brand-500 focus:outline-none";

  const errors: Record<string, string> = {
    invalid_credentials: lang === "ar" ? "معرف أو كلمة مرور غير صحيحة" : "Identifiant ou mot de passe incorrect",
    account_exists: lang === "ar" ? "هذا الحساب موجود بالفعل، سجّل الدخول" : "Ce compte existe déjà, connectez-vous",
    invalid_phone: lang === "ar" ? "رقم غير صالح" : "Numéro invalide",
  };

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const login = String(fd.get("login") ?? "");
    const password = String(fd.get("password") ?? "");
    const name = String(fd.get("name") ?? "");
    startTransition(async () => {
      const res = await passwordAuth(mode, login, password, name || undefined);
      if (!res.ok) setError(errors[res.error] ?? res.error);
      else {
        const dest = next || (res.role === "ADMIN" ? "/admin" : "/");
        router.push(dest);
        router.refresh();
      }
    });
  }

  return (
    <div className="mt-6">
      {/* Onglets connexion / inscription */}
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 text-sm font-semibold">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError(null); }}
            className={`rounded-lg py-2 transition ${mode === m ? "bg-white shadow text-brand-700" : "text-slate-500"}`}
          >
            {m === "login" ? (lang === "ar" ? "تسجيل الدخول" : "Connexion") : (lang === "ar" ? "حساب جديد" : "Créer un compte")}
          </button>
        ))}
      </div>

      <form onSubmit={onSubmit} className="mt-5 space-y-4">
        {mode === "register" && (
          <div>
            <label className="text-xs font-semibold text-slate-500">{lang === "ar" ? "الاسم (اختياري)" : "Nom (optionnel)"}</label>
            <input name="name" className={`mt-1 ${input}`} />
          </div>
        )}
        <div>
          <label className="text-xs font-semibold text-slate-500">
            {lang === "ar" ? "الهاتف أو البريد الإلكتروني" : "Téléphone ou email"}
          </label>
          <input name="login" required dir="ltr" placeholder="+222 XX XX XX XX" className={`mt-1 ${input}`} />
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-500">
            {lang === "ar" ? "كلمة المرور" : "Mot de passe"} {mode === "register" && <span className="text-slate-400">(min. 6)</span>}
          </label>
          <input name="password" required type="password" minLength={6} dir="ltr" className={`mt-1 ${input}`} />
        </div>
        {error && <p className="text-sm text-red-600 text-center font-medium">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-xl bg-brand-600 py-3.5 font-bold text-white hover:bg-brand-700 disabled:opacity-60"
        >
          {pending ? "…" : mode === "login" ? labels.verify : (lang === "ar" ? "إنشاء الحساب" : "Créer le compte")}
        </button>
      </form>
    </div>
  );
}
