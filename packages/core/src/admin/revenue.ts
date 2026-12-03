import { prisma } from "@herrglow/db";
import type { Bill } from "./bill-math";

export interface RevenuePoint {
  label: string;
  revenue: number;
  collected: number;
  bookings: number;
}
export interface RevenueSlice {
  name: string;
  value: number;
  count?: number;
}

export interface RevenueOverview {
  days: number;
  bucket: "day" | "week" | "month";
  kpis: {
    revenue: number;
    prevRevenue: number;
    collected: number;
    outstanding: number;
    discounts: number;
    bookings: number;
    prevBookings: number;
    avgOrder: number;
    completedRevenue: number;
    upcomingRevenue: number;
    cancelledLeads: number;
  };
  series: RevenuePoint[];
  byCategory: RevenueSlice[];
  byService: RevenueSlice[];
  byPro: RevenueSlice[];
  payment: RevenueSlice[];
  funnel: RevenueSlice[];
  weekday: RevenueSlice[];
  topBookings: {
    id: string;
    ref: string;
    name: string;
    date: string;
    total: number;
    status: string;
  }[];
}

const num = (v: unknown) => (v == null ? 0 : Number(v) || 0);
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

function bucketKey(d: Date, bucket: "day" | "week" | "month") {
  if (bucket === "month") return d.toISOString().slice(0, 7);
  if (bucket === "week") {
    const x = new Date(d);
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7)); // Monday
    return dayKey(x);
  }
  return dayKey(d);
}

function labelOf(key: string, bucket: "day" | "week" | "month") {
  const d = new Date(key.length === 7 ? `${key}-01T00:00:00Z` : `${key}T00:00:00Z`);
  return bucket === "month"
    ? d.toLocaleDateString("en-IN", { month: "short", year: "2-digit", timeZone: "UTC" })
    : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** Money earned = value of confirmed (BOOKED) + COMPLETED bookings, dated by the appointment date. */
export async function getRevenueOverview(days = 30): Promise<RevenueOverview> {
  const now = new Date();
  const since = new Date(now.getTime() - days * 86400000);
  const prevSince = new Date(since.getTime() - days * 86400000);
  const bucket = days <= 31 ? "day" : days <= 120 ? "week" : "month";

  const [rows, funnelRows, services] = await Promise.all([
    prisma.lead.findMany({
      where: {
        status: { in: ["BOOKED", "COMPLETED"] },
        OR: [{ eventDate: { gte: prevSince } }, { eventDate: null, createdAt: { gte: prevSince } }],
      },
      select: {
        id: true,
        bookingRef: true,
        name: true,
        status: true,
        createdAt: true,
        eventDate: true,
        finalAmount: true,
        amount: true,
        discount: true,
        paymentStatus: true,
        meta: true,
        pro: { select: { name: true } },
        services: { select: { serviceId: true } },
      },
    }),
    prisma.lead.groupBy({
      by: ["status"],
      where: { createdAt: { gte: since } },
      _count: { _all: true },
    }),
    prisma.service.findMany({
      select: { id: true, title: true, category: { select: { name: true } } },
    }),
  ]);
  const svc = new Map(services.map((s) => [s.id, s]));

  const when = (r: (typeof rows)[number]) => r.eventDate ?? r.createdAt;
  const total = (r: (typeof rows)[number]) => num(r.finalAmount ?? r.amount);
  const inCur = rows.filter(
    (r) => when(r) >= since && when(r) <= new Date(now.getTime() + 366 * 86400000)
  );
  const inPrev = rows.filter((r) => when(r) >= prevSince && when(r) < since);

  const collectedOf = (r: (typeof rows)[number]) => {
    const t = total(r);
    if (r.paymentStatus === "paid") return t;
    const bill = (r.meta as { bill?: Bill } | null)?.bill;
    return Math.min(t, num(bill?.advancePaid));
  };

  const revenue = inCur.reduce((s, r) => s + total(r), 0);
  const collected = inCur.reduce((s, r) => s + collectedOf(r), 0);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  // time series with empty buckets filled
  const map = new Map<string, RevenuePoint>();
  const cursor = new Date(since);
  cursor.setUTCHours(0, 0, 0, 0);
  const end = now.getTime();
  while (cursor.getTime() <= end) {
    const k = bucketKey(cursor, bucket);
    if (!map.has(k))
      map.set(k, { label: labelOf(k, bucket), revenue: 0, collected: 0, bookings: 0 });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  for (const r of inCur) {
    const k = bucketKey(when(r), bucket);
    const p = map.get(k) ?? { label: labelOf(k, bucket), revenue: 0, collected: 0, bookings: 0 };
    p.revenue += total(r);
    p.collected += collectedOf(r);
    p.bookings += 1;
    map.set(k, p);
  }
  const series = [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([, v]) => v);

  // split each booking over its services (bill lines when present, else equal share)
  const byCat = new Map<string, RevenueSlice>();
  const bySvc = new Map<string, RevenueSlice>();
  const add = (m: Map<string, RevenueSlice>, name: string, value: number) => {
    const e = m.get(name) ?? { name, value: 0, count: 0 };
    e.value += value;
    e.count = (e.count ?? 0) + 1;
    m.set(name, e);
  };
  for (const r of inCur) {
    const bill = (r.meta as { bill?: Bill } | null)?.bill;
    const lines: { serviceId?: string; name: string; value: number }[] = [];
    if (bill?.items?.length) {
      const sub = bill.items.reduce((s, i) => s + i.qty * i.rate, 0) || 1;
      const t = total(r);
      for (const i of bill.items) {
        lines.push({ serviceId: i.serviceId, name: i.name, value: (i.qty * i.rate * t) / sub });
      }
    } else if (r.services.length) {
      const share = total(r) / r.services.length;
      for (const s of r.services) lines.push({ serviceId: s.serviceId, name: "", value: share });
    }
    for (const l of lines) {
      const s = l.serviceId ? svc.get(l.serviceId) : undefined;
      add(byCat, s?.category.name ?? "Other", l.value);
      add(bySvc, s?.title ?? (l.name || "Custom service"), l.value);
    }
  }
  const top = (m: Map<string, RevenueSlice>, n: number) =>
    [...m.values()]
      .map((x) => ({ ...x, value: Math.round(x.value) }))
      .sort((a, b) => b.value - a.value)
      .slice(0, n);

  const byPro = new Map<string, RevenueSlice>();
  for (const r of inCur) add(byPro, r.pro?.name ?? "Unassigned", total(r));

  const payMap: Record<string, string> = {
    paid: "Fully paid",
    advance_paid: "Advance received",
    pending: "Payment pending",
  };
  const pay = new Map<string, RevenueSlice>();
  for (const r of inCur) add(pay, payMap[r.paymentStatus] ?? r.paymentStatus, total(r));

  const wd = WEEKDAYS.map((name) => ({ name, value: 0, count: 0 }));
  for (const r of inCur) {
    const w = wd[when(r).getUTCDay()]!;
    w.value += total(r);
    w.count += 1;
  }

  const fc = Object.fromEntries(funnelRows.map((f) => [f.status, f._count._all])) as Record<
    string,
    number
  >;
  const allLeads = Object.values(fc).reduce((a, b) => a + b, 0);
  const booked = (fc.BOOKED ?? 0) + (fc.COMPLETED ?? 0);
  const funnel: RevenueSlice[] = [
    { name: "All enquiries", value: allLeads },
    {
      name: "Contacted / quoted",
      value:
        allLeads - (fc.NEW ?? 0) - (fc.LOST ?? 0) >= booked
          ? allLeads - (fc.NEW ?? 0) - (fc.LOST ?? 0)
          : booked,
    },
    { name: "Booked", value: booked },
    { name: "Completed", value: fc.COMPLETED ?? 0 },
  ];

  const upcomingRevenue = inCur
    .filter((r) => r.status === "BOOKED" && when(r) >= today)
    .reduce((s, r) => s + total(r), 0);

  return {
    days,
    bucket,
    kpis: {
      revenue,
      prevRevenue: inPrev.reduce((s, r) => s + total(r), 0),
      collected,
      outstanding: revenue - collected,
      discounts: inCur.reduce((s, r) => s + num(r.discount), 0),
      bookings: inCur.length,
      prevBookings: inPrev.length,
      avgOrder: inCur.length ? Math.round(revenue / inCur.length) : 0,
      completedRevenue: inCur
        .filter((r) => r.status === "COMPLETED")
        .reduce((s, r) => s + total(r), 0),
      upcomingRevenue,
      cancelledLeads: fc.LOST ?? 0,
    },
    series: series.map((p) => ({
      ...p,
      revenue: Math.round(p.revenue),
      collected: Math.round(p.collected),
    })),
    byCategory: top(byCat, 8),
    byService: top(bySvc, 8),
    byPro: top(byPro, 8),
    payment: [...pay.values()].map((x) => ({ ...x, value: Math.round(x.value) })),
    funnel,
    weekday: wd.map((w) => ({ ...w, value: Math.round(w.value) })),
    topBookings: [...inCur]
      .sort((a, b) => total(b) - total(a))
      .slice(0, 8)
      .map((r) => ({
        id: r.id,
        ref: r.bookingRef ?? r.id.slice(-6),
        name: r.name,
        date: when(r).toISOString(),
        total: total(r),
        status: r.status,
      })),
  };
}
