"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { Plus, Printer, Trash2 } from "lucide-react";
import { billTotals, type Bill, type BillItem } from "@/lib/bill-math";
import { inputCls } from "@/components/admin/ui";

export interface CatalogService {
  id: string;
  title: string;
  category: string;
  rate: number;
  variants: { name: string; rate: number }[];
  addons: { name: string; rate: number }[];
}

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

export function BillEditor({
  leadId,
  initial,
  saved,
  catalog,
  invoiceHref,
  action,
}: {
  leadId: string;
  initial: Bill;
  saved: boolean;
  catalog: CatalogService[];
  invoiceHref: string;
  action: (id: string, bill: Bill) => Promise<Bill>;
}) {
  const [items, setItems] = useState<BillItem[]>(initial.items);
  const [discount, setDiscount] = useState(String(initial.discount || ""));
  const [advance, setAdvance] = useState(String(initial.advancePaid || ""));
  const [note, setNote] = useState(initial.note ?? "");
  const [query, setQuery] = useState("");
  const [pick, setPick] = useState<CatalogService | null>(null);
  const [variant, setVariant] = useState("");
  const [cName, setCName] = useState("");
  const [cRate, setCRate] = useState("");
  const [cQty, setCQty] = useState("1");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [dirty, setDirty] = useState(!saved);
  const [pending, start] = useTransition();

  const totals = billTotals({
    items,
    discount: Number(discount) || 0,
    advancePaid: Number(advance) || 0,
  });
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return catalog.filter((s) => `${s.title} ${s.category}`.toLowerCase().includes(q)).slice(0, 8);
  }, [catalog, query]);

  const touch = () => {
    setDirty(true);
    setMsg(null);
  };
  const patch = (i: number, p: Partial<BillItem>) => {
    setItems((all) => all.map((it, k) => (k === i ? { ...it, ...p } : it)));
    touch();
  };
  const add = (it: BillItem) => {
    setItems((all) => [...all, it]);
    touch();
  };

  const addPicked = () => {
    if (!pick) return;
    const v = pick.variants.find((x) => x.name === variant);
    add({
      name: pick.title,
      detail: v?.name,
      qty: 1,
      rate: v?.rate ?? pick.rate,
      serviceId: pick.id,
    });
    setPick(null);
    setVariant("");
    setQuery("");
  };

  const addCustom = () => {
    const name = cName.trim();
    if (!name) return;
    add({
      name,
      qty: Math.min(99, Math.max(1, Math.round(Number(cQty)) || 1)),
      rate: Math.max(0, Math.round(Number(cRate)) || 0),
    });
    setCName("");
    setCRate("");
    setCQty("1");
  };

  const save = () =>
    start(async () => {
      try {
        await action(leadId, {
          invoiceNo: initial.invoiceNo,
          issuedAt: initial.issuedAt,
          items,
          discount: Number(discount) || 0,
          advancePaid: Number(advance) || 0,
          note,
        });
        setDirty(false);
        setMsg({ ok: true, text: "Bill saved" });
      } catch (e) {
        setMsg({ ok: false, text: (e as Error).message || "Could not save the bill" });
      }
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono font-bold text-plum-950">{initial.invoiceNo}</span>
        {saved && !dirty ? (
          <Link
            href={invoiceHref}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 font-semibold text-plum-900 hover:bg-blush-100"
          >
            <Printer className="size-3.5" /> Open invoice / print
          </Link>
        ) : (
          <span className="text-ink-soft">Save the bill to get the printable invoice</span>
        )}
      </div>

      {/* line items */}
      <div className="overflow-hidden rounded-xl border border-line">
        <table className="w-full text-sm">
          <thead className="bg-blush-50 text-left text-[11px] uppercase tracking-wide text-ink-soft">
            <tr>
              <th className="px-3 py-2">Service</th>
              <th className="w-16 px-2 py-2">Qty</th>
              <th className="w-24 px-2 py-2">Rate ₹</th>
              <th className="w-24 px-2 py-2 text-right">Amount</th>
              <th className="w-9" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-xs text-ink-soft">
                  No items yet. Add a service below.
                </td>
              </tr>
            )}
            {items.map((it, i) => (
              <tr key={i} className="align-top">
                <td className="px-3 py-2">
                  <input
                    value={it.name}
                    onChange={(e) => patch(i, { name: e.target.value })}
                    className={inputCls + " !min-h-8 !py-1 font-medium"}
                    aria-label="Service name"
                  />
                  <input
                    value={it.detail ?? ""}
                    onChange={(e) => patch(i, { detail: e.target.value })}
                    placeholder="Option / note (optional)"
                    className={inputCls + " mt-1 !min-h-7 !py-0.5 text-xs"}
                    aria-label="Service detail"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={it.qty}
                    onChange={(e) => patch(i, { qty: Number(e.target.value) })}
                    className={inputCls + " !min-h-8 !py-1"}
                    aria-label="Quantity"
                  />
                </td>
                <td className="px-2 py-2">
                  <input
                    type="number"
                    min={0}
                    value={it.rate}
                    onChange={(e) => patch(i, { rate: Number(e.target.value) })}
                    className={inputCls + " !min-h-8 !py-1"}
                    aria-label="Rate"
                  />
                </td>
                <td className="px-2 py-3 text-right font-semibold text-plum-950">
                  {inr(Math.max(0, it.qty) * Math.max(0, it.rate))}
                </td>
                <td className="pr-2 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setItems((all) => all.filter((_, k) => k !== i));
                      touch();
                    }}
                    className="rounded-md p-1.5 text-ink-soft hover:bg-rose-50 hover:text-rose-700"
                    aria-label="Remove item"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* add from catalogue */}
      <div className="rounded-xl border border-dashed border-line bg-ivory-deep/40 p-3">
        <p className="mb-2 text-xs font-semibold text-plum-900">
          Select a service from the catalogue
        </p>
        {pick ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-plum-950">{pick.title}</span>
            {pick.variants.length > 0 && (
              <select
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                className={inputCls + " !min-h-8 !py-1 max-w-64"}
              >
                <option value="">Base price ({inr(pick.rate)})</option>
                {pick.variants.map((v) => (
                  <option key={v.name} value={v.name}>
                    {v.name} ({inr(v.rate)})
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={addPicked}
              className="rounded-lg bg-plum-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-plum-950"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setPick(null)}
              className="text-xs text-ink-soft underline"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search service (e.g. bridal, wax, facial)…"
              className={inputCls + " !min-h-9"}
            />
            {matches.length > 0 && (
              <ul
                data-lenis-prevent
                className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto overscroll-contain rounded-xl border border-line bg-white py-1 shadow-lift"
              >
                {matches.map((s) => (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => setPick(s)}
                      className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-blush-50"
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-medium text-plum-950">{s.title}</span>
                        <span className="ml-2 text-xs text-ink-soft">{s.category}</span>
                      </span>
                      <span className="shrink-0 font-semibold text-plum-900">{inr(s.rate)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        <div className="mt-3 border-t border-dashed border-line pt-3">
          <p className="mb-2 text-xs font-semibold text-plum-900">
            Or add your own service (type name and price)
          </p>
          <div className="grid grid-cols-[1fr_5rem_6rem_auto] items-end gap-2 max-sm:grid-cols-2">
            <input
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustom();
                }
              }}
              placeholder="Service name, e.g. Hair spa"
              aria-label="Custom service name"
              className={inputCls + " !min-h-9 max-sm:col-span-2"}
            />
            <input
              type="number"
              min={1}
              max={99}
              value={cQty}
              onChange={(e) => setCQty(e.target.value)}
              aria-label="Custom service quantity"
              placeholder="Qty"
              className={inputCls + " !min-h-9"}
            />
            <input
              type="number"
              min={0}
              value={cRate}
              onChange={(e) => setCRate(e.target.value)}
              aria-label="Custom service price"
              placeholder="Price ₹"
              className={inputCls + " !min-h-9"}
            />
            <button
              type="button"
              onClick={addCustom}
              disabled={!cName.trim()}
              className="inline-flex min-h-9 items-center justify-center gap-1 rounded-lg bg-rose-700 px-3 text-xs font-bold text-white hover:bg-rose-800 disabled:opacity-50 max-sm:col-span-2"
            >
              <Plus className="size-3.5" /> Add
            </button>
          </div>
        </div>
      </div>

      {/* totals */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-3">
          <label className="grid gap-1 text-xs font-medium text-ink-soft">
            Discount (₹)
            <input
              type="number"
              min={0}
              value={discount}
              onChange={(e) => {
                setDiscount(e.target.value);
                touch();
              }}
              className={inputCls}
              placeholder="0"
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-ink-soft">
            Advance received (₹) · 10% = {inr(totals.advanceRequired)}
            <input
              type="number"
              min={0}
              value={advance}
              onChange={(e) => {
                setAdvance(e.target.value);
                touch();
              }}
              className={inputCls}
              placeholder="0"
            />
          </label>
          <label className="grid gap-1 text-xs font-medium text-ink-soft">
            Note on invoice (optional)
            <textarea
              rows={2}
              value={note}
              onChange={(e) => {
                setNote(e.target.value);
                touch();
              }}
              className={inputCls}
            />
          </label>
        </div>
        <dl className="space-y-2 rounded-xl border border-line bg-blush-50/60 p-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-soft">Subtotal</dt>
            <dd className="font-medium">{inr(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Discount</dt>
            <dd className="font-medium text-emerald-800">− {inr(totals.discount)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base">
            <dt className="font-bold text-plum-950">Total</dt>
            <dd className="font-bold text-plum-950">{inr(totals.total)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-soft">Advance received</dt>
            <dd className="font-medium">{inr(totals.advancePaid)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2">
            <dt className="font-semibold text-plum-950">Balance to collect</dt>
            <dd className="font-bold text-rose-800">{inr(totals.balance)}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={save}
          disabled={pending || !dirty}
          className="rounded-xl bg-plum-800 px-5 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-plum-950 disabled:opacity-50"
        >
          {pending ? "Saving…" : "Save bill"}
        </button>
        {dirty && !pending && <span className="text-xs text-amber-800">Unsaved changes</span>}
        {msg && (
          <span
            className={
              msg.ok ? "text-xs font-medium text-emerald-800" : "text-xs font-medium text-rose-700"
            }
          >
            {msg.text}
          </span>
        )}
      </div>
    </div>
  );
}
