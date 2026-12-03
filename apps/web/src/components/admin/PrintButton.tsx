"use client";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-xl bg-plum-800 px-5 py-2.5 text-sm font-bold text-white shadow-soft hover:bg-plum-950"
    >
      Print / Save as PDF
    </button>
  );
}
