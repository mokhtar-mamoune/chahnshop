"use client";

import Swal from "sweetalert2";

const base = {
  confirmButtonColor: "#0284c7",
  cancelButtonColor: "#64748b",
  customClass: { popup: "rounded-2xl" },
};

export async function confirmDialog(title: string, text?: string): Promise<boolean> {
  const res = await Swal.fire({
    ...base,
    title,
    text,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Oui",
    cancelButtonText: "Annuler",
    reverseButtons: true,
  });
  return res.isConfirmed;
}

export async function alertDialog(title: string, text?: string, icon: "success" | "error" | "info" = "info") {
  await Swal.fire({ ...base, title, text, icon, confirmButtonText: "OK" });
}
