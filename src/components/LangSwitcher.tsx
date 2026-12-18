"use client";

import { useRouter } from "next/navigation";
import { setLang } from "@/app/actions";
import type { Lang } from "@/lib/i18n";

export function LangSwitcher({ lang }: { lang: Lang }) {
  const router = useRouter();
  return (
    <div className="flex rounded-full border border-slate-200 overflow-hidden text-xs font-semibold">
      {(["fr", "ar"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={async () => {
            await setLang(l);
            router.refresh();
          }}
          className={`px-2.5 py-1 ${lang === l ? "bg-brand-600 text-white" : "text-slate-500 hover:bg-slate-100"}`}
        >
          {l === "fr" ? "FR" : "ع"}
        </button>
      ))}
    </div>
  );
}
