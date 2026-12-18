"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminDeleteUser } from "@/app/actions";
import { confirmDialog } from "@/lib/swal";

export function UserRowActions({ id, isSelf, editLabel, deleteLabel }: { id: string; isSelf: boolean; editLabel: string; deleteLabel: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex items-center gap-2 shrink-0">
      <Link
        href={`/admin/utilisateurs?edit=${id}`}
        className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold hover:bg-brand-50 hover:text-brand-700 transition"
      >
        {editLabel}
      </Link>
      {!isSelf && (
        <button
          disabled={pending}
          onClick={async () => {
            if (await confirmDialog(deleteLabel + " ?")) {
              startTransition(async () => {
                await adminDeleteUser(id);
                router.refresh();
              });
            }
          }}
          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
        >
          {deleteLabel}
        </button>
      )}
    </div>
  );
}
