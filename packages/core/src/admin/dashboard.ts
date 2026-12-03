import { prisma } from "@herrglow/db";
import type { LeadStatus } from "@herrglow/db";
import { BOOKING_STATUSES, LEAD_STATUSES } from "./leads";

export interface DashboardStats {
  from: string;
  to: string;
  leads: { total: number; byStatus: Partial<Record<LeadStatus, number>> };
  bookings: {
    total: number;
    byStatus: Partial<Record<LeadStatus, number>>;
    unassigned: number;
    upcoming: number;
    revenue: number;
  };
  outOfArea: number;
  activePros: number;
  newApplications: number;
  series: { label: string; leads: number; bookings: number }[];
}

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

/** Everything on the admin dashboard for leads created between `from` and `to` (inclusive, UTC days). */
export async function getDashboardStats(from: Date, to: Date): Promise<DashboardStats> {
  const start = new Date(from);
  start.setUTCHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setUTCHours(23, 59, 59, 999);
  const range = { gte: start, lte: end };
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [rows, activePros, newApplications, upcoming, revenueAgg] = await Promise.all([
    prisma.lead.findMany({
      where: { createdAt: range },
      select: { createdAt: true, status: true, proId: true, tags: true },
    }),
    prisma.pro.count({ where: { status: "ACTIVE" } }),
    prisma.proApplication.count({ where: { status: "NEW" } }),
    prisma.lead.count({
      where: { createdAt: range, status: "BOOKED", eventDate: { gte: today } },
    }),
    prisma.lead.aggregate({
      _sum: { finalAmount: true, amount: true },
      where: { createdAt: range, status: { in: BOOKING_STATUSES } },
    }),
  ]);

  const isBooking = (s: LeadStatus) => BOOKING_STATUSES.includes(s);
  const leadsBy: Partial<Record<LeadStatus, number>> = {};
  const bookBy: Partial<Record<LeadStatus, number>> = {};
  let unassigned = 0;
  let outOfArea = 0;
  for (const r of rows) {
    const bucket = isBooking(r.status) ? bookBy : LEAD_STATUSES.includes(r.status) ? leadsBy : null;
    if (bucket) bucket[r.status] = (bucket[r.status] ?? 0) + 1;
    if (isBooking(r.status) && !r.proId) unassigned++;
    if (r.tags.includes("out_of_area")) outOfArea++;
  }

  // chart buckets: daily up to 45 days, weekly after that
  const spanDays = Math.round((end.getTime() - start.getTime()) / 86400000) + 1;
  const weekly = spanDays > 45;
  const keyOf = (d: Date) => {
    if (!weekly) return dayKey(d);
    const x = new Date(d);
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return dayKey(x);
  };
  const map = new Map<string, { leads: number; bookings: number }>();
  for (const c = new Date(start); c <= end; c.setUTCDate(c.getUTCDate() + 1)) {
    const k = keyOf(c);
    if (!map.has(k)) map.set(k, { leads: 0, bookings: 0 });
  }
  for (const r of rows) {
    const e = map.get(keyOf(r.createdAt));
    if (!e) continue;
    if (isBooking(r.status)) e.bookings++;
    else e.leads++;
  }
  const series = [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => ({
      label: new Date(`${k}T00:00:00Z`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
      }),
      ...v,
    }));

  const sum = (o: Partial<Record<LeadStatus, number>>) =>
    Object.values(o).reduce((a, b) => a + (b ?? 0), 0);

  return {
    from: dayKey(start),
    to: dayKey(end),
    leads: { total: sum(leadsBy), byStatus: leadsBy },
    bookings: {
      total: sum(bookBy),
      byStatus: bookBy,
      unassigned,
      upcoming,
      revenue: Number(revenueAgg._sum.finalAmount ?? revenueAgg._sum.amount ?? 0),
    },
    outOfArea,
    activePros,
    newApplications,
    series,
  };
}
