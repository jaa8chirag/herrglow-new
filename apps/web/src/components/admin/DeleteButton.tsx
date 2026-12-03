"use client";

import { useFormStatus } from "react-dom";

export function DeleteButton({ label = "Delete" }: { label?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (!confirm("Delete permanently? This cannot be undone.")) e.preventDefault();
      }}
      className="rounded-xl border border-rose-300 bg-white px-4 py-2 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
    >
      {pending ? "Deleting…" : label}
    </button>
  );
}
