"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminDeleteCategory } from "@/app/actions";
import { confirmDialog } from "@/lib/swal";

export function CategoryRowActions({ id, editLabel, deleteLabel }: { id: string; editLabel: string; deleteLabel: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-center gap-2 shrink-0">
      <Link
        href={`/admin/categories?edit=${id}`}
        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold hover:bg-brand-50 hover:text-brand-700 transition"
      >
        {editLabel}
      </Link>
      <button
        disabled={pending}
        onClick={async () => {
          if (await confirmDialog(deleteLabel + " ?")) {
            startTransition(async () => {
              await adminDeleteCategory(id);
              router.refresh();
            });
          }
        }}
        className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
      >
        {deleteLabel}
      </button>
    </div>
  );
}
