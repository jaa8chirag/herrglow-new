/** Pure bill types + maths (no database), safe to import from client components. */

export interface BillItem {
  name: string;
  /** variant / add-on / note shown under the name */
  detail?: string;
  qty: number;
  rate: number;
  serviceId?: string;
}

export interface Bill {
  invoiceNo: string;
  issuedAt: string;
  items: BillItem[];
  discount: number;
  /** advance actually received from the customer */
  advancePaid: number;
  note?: string;
}

export const ADVANCE_PERCENT = 10;

export function billTotals(b: Pick<Bill, "items" | "discount" | "advancePaid">) {
  const subtotal = b.items.reduce((s, i) => s + Math.max(0, i.qty) * Math.max(0, i.rate), 0);
  const discount = Math.min(Math.max(0, b.discount), subtotal);
  const total = subtotal - discount;
  const advanceRequired = Math.round((total * ADVANCE_PERCENT) / 100);
  const advancePaid = Math.min(Math.max(0, b.advancePaid), total);
  return {
    subtotal,
    discount,
    total,
    advanceRequired,
    advancePaid,
    balance: total - advancePaid,
  };
}
