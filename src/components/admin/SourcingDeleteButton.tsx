"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminDeleteSourcing } from "@/app/actions";
import { confirmDialog } from "@/lib/swal";

export function SourcingDeleteButton({ id, label }: { id: string; label: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      disabled={pending}
      onClick={async () => {
        if (await confirmDialog(label + " ?")) {
          startTransition(async () => {
            await adminDeleteSourcing(id);
            router.refresh();
          });
        }
      }}
      className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 transition"
    >
      {label}
    </button>
  );
}
