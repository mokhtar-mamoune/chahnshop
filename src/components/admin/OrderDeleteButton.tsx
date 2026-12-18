"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminDeleteOrder } from "@/app/actions";
import { confirmDialog } from "@/lib/swal";

export function OrderDeleteButton({ orderId, label }: { orderId: string; label: string }) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <button
      disabled={pending}
      onClick={async () => {
        if (await confirmDialog(label + " ?")) {
          startTransition(async () => {
            await adminDeleteOrder(orderId);
            router.push("/admin/commandes");
            router.refresh();
          });
        }
      }}
      className="rounded-xl bg-red-50 border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
    >
      {label}
    </button>
  );
}
