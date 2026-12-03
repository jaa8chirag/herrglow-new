import Link from "next/link";
import { getRevenueOverview } from "@herrglow/core";
import { PageHeader, Panel } from "@/components/admin/layout";
import { Pill } from "@/components/admin/ui";
import {
  BookingsBar,
  Donut,
  FunnelBars,
  HorizontalBars,
  TrendChart,
  WeekdayBars,
} from "@/components/admin/RevenueCharts";
import { requireAdmin } from "@/lib/admin";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export const metadata = { title: "Revenue | HerrGlow Admin" };

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const RANGES = [
  { label: "30 Days", val: 30 },
  { label: "90 Days", val: 90 },
  { label: "1 Year", val: 365 },
];

function Delta({ cur, prev }: { cur: number; prev: number }) {
  if (prev === 0 && cur === 0) return <span className="text-ink-soft">no change</span>;
  if (prev === 0) return <span className="font-semibold text-emerald-700">new</span>;
  const pct = Math.round(((cur - prev) / prev) * 100);
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  return (
    <span
      className={`inline-flex items-center gap-0.5 font-semibold ${pct > 0 ? "text-emerald-700" : pct < 0 ? "text-rose-700" : "text-ink-soft"}`}
    >
      <Icon className="size-3.5" />
      {Math.abs(pct)}%
    </span>
  );
}

function Kpi({
  label,
  value,
  children,
  accent = "text-plum-950",
}: {
  label: string;
  value: string;
  children?: React.ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4 shadow-soft">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">{label}</p>
      <p className={`mt-2 font-serif text-2xl font-bold sm:text-3xl ${accent}`}>{value}</p>
      {children && <p className="mt-1 text-xs text-ink-soft">{children}</p>}
    </div>
  );
}

export default async function RevenuePage(props: PageProps<"/admin/revenue">) {
  await requireAdmin();
  const sp = await props.searchParams;
  const raw = Number(Array.isArray(sp.days) ? sp.days[0] : sp.days);
  const days = RANGES.some((r) => r.val === raw) ? raw : 30;
  const d = await getRevenueOverview(days);
  const k = d.kpis;
  const collectedPct = k.revenue > 0 ? Math.round((k.collected / k.revenue) * 100) : 0;
  const bucketName = d.bucket === "day" ? "daily" : d.bucket === "week" ? "weekly" : "monthly";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue"
        subtitle={`Confirmed and completed bookings over the last ${days} days, dated by appointment date.`}
        actions={RANGES.map((r) => (
          <Link
            key={r.val}
            href={`/admin/revenue?days=${r.val}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              days === r.val
                ? "bg-plum-800 text-white shadow-xs"
                : "border border-line bg-white text-ink-soft hover:bg-blush-50 hover:text-ink"
            }`}
          >
            {r.label}
          </Link>
        ))}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Booked revenue" value={inr(k.revenue)} accent="text-rose-700">
          <Delta cur={k.revenue} prev={k.prevRevenue} /> vs previous {days} days
        </Kpi>
        <Kpi label="Collected" value={inr(k.collected)} accent="text-emerald-700">
          {collectedPct}% of booked value received
        </Kpi>
        <Kpi label="Outstanding balance" value={inr(k.outstanding)} accent="text-amber-700">
          To collect from customers
        </Kpi>
        <Kpi label="Bookings" value={String(k.bookings)}>
          <Delta cur={k.bookings} prev={k.prevBookings} /> vs previous {days} days
        </Kpi>
        <Kpi label="Avg. order value" value={inr(k.avgOrder)}>
          Per confirmed booking
        </Kpi>
        <Kpi label="Completed revenue" value={inr(k.completedRevenue)}>
          Services already delivered
        </Kpi>
        <Kpi label="Upcoming revenue" value={inr(k.upcomingRevenue)}>
          Confirmed, appointment ahead
        </Kpi>
        <Kpi label="Discounts given" value={inr(k.discounts)}>
          {k.cancelledLeads} leads lost in this period
        </Kpi>
      </div>

      <Panel title={`Revenue trend (${bucketName})`}>
        <TrendChart data={d.series} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Bookings count">
          <BookingsBar data={d.series} />
        </Panel>
        <Panel title="Payment status">
          <Donut data={d.payment} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Revenue by category">
          <HorizontalBars data={d.byCategory} />
        </Panel>
        <Panel title="Top services">
          <HorizontalBars data={d.byService} color="#c9727e" />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Revenue by beautician">
          <HorizontalBars data={d.byPro} color="#a9833c" />
        </Panel>
        <Panel title="Best days of the week">
          <WeekdayBars data={d.weekday} />
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={`Enquiry → booking funnel (last ${days} days)`}>
          <FunnelBars data={d.funnel} />
        </Panel>
        <Panel title="Biggest bookings">
          {d.topBookings.length === 0 ? (
            <p className="py-8 text-center text-xs text-ink-soft">No bookings in this period.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {d.topBookings.map((b) => (
                <li key={b.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/leads/${b.id}`}
                      className="font-mono text-xs font-bold text-rose-700 hover:underline"
                    >
                      #{b.ref}
                    </Link>
                    <p className="truncate font-medium text-plum-950">{b.name}</p>
                    <p className="text-xs text-ink-soft">
                      {new Date(b.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-semibold text-plum-950">{inr(b.total)}</p>
                    <Pill tone={b.status === "COMPLETED" ? "good" : "info"}>
                      {b.status === "COMPLETED" ? "Completed" : "Booked"}
                    </Pill>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
