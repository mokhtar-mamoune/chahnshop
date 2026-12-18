"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { adminValidatePayment, adminUpdateOrderStatus, adminUpdatePaymentStatus } from "@/app/actions";

export function AdminPaymentActions({
  paymentId,
  approveLabel,
  rejectLabel,
}: {
  paymentId: string;
  approveLabel: string;
  rejectLabel: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex gap-2 pt-1">
      <button
        disabled={pending}
        onClick={() => startTransition(async () => { await adminValidatePayment(paymentId, true); router.refresh(); })}
        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
      >
        {approveLabel}
      </button>
      <button
        disabled={pending}
        onClick={() => {
          const note = prompt(rejectLabel + " — note (optionnel) :");
          if (note === null) return;
          startTransition(async () => { await adminValidatePayment(paymentId, false, note); router.refresh(); });
        }}
        className="rounded-lg bg-red-100 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-200"
      >
        {rejectLabel}
      </button>
    </div>
  );
}

export function AdminStatusSelect({
  orderId,
  current,
  statuses,
  field,
}: {
  orderId: string;
  current: string;
  statuses: readonly string[];
  field?: "payment";
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <select
      defaultValue={current}
      disabled={pending}
      onChange={(e) => {
        const v = e.target.value;
        startTransition(async () => {
          if (field === "payment") {
            await adminUpdatePaymentStatus(orderId, v);
          } else {
            await adminUpdateOrderStatus(orderId, v);
          }
          router.refresh();
        });
      }}
      className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm font-semibold bg-white"
    >
      {statuses.map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>
  );
}
