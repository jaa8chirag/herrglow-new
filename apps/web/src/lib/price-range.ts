/** Parses a stored range label like "₹90 - ₹110" (or "Rs. 90 - 110") into numbers. */
export function parsePriceRange(label?: string | null): { low: number; high: number } | null {
  if (!label) return null;
  const m = label.match(/^\s*(?:₹|Rs\.?)?\s*([\d,]+)\s*[-–]\s*(?:₹|Rs\.?)?\s*([\d,]+)\s*$/i);
  if (!m) return null;
  const low = Number(m[1].replace(/,/g, ""));
  const high = Number(m[2].replace(/,/g, ""));
  return low > 0 && high > low ? { low, high } : null;
}

/** Range for a stored (low-end) price: high end is +22%, i.e. ±10% around the reference price. */
export function rangeOfPrice(p: number): { low: number; high: number } {
  const low = Math.round(p);
  const high = Math.round((p * 11) / 9 / 10) * 10;
  return { low, high: high > low ? high : low };
}

export function formatRupeeRange(r: { low: number; high: number }): string {
  const f = (n: number) => `₹${n.toLocaleString("en-IN")}`;
  return r.high > r.low ? `${f(r.low)} - ${f(r.high)}` : f(r.low);
}
