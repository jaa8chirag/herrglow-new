import Link from "next/link";
import { STATUS_LABEL, getDashboardStats } from "@herrglow/core";
import type { LeadStatus } from "@herrglow/db";
import { requireAdmin } from "@/lib/admin";
import { ActivityBars, StatusBars } from "@/components/admin/DashboardCharts";
import {
  ExternalLink,
  ArrowRight,
  Scissors,
  Settings,
  Users,
  Zap,
  AlertCircle,
  UserCheck,
  Inbox,
  CalendarCheck2,
} from "lucide-react";

const LEAD_ORDER: LeadStatus[] = ["NEW", "CONTACTED", "FOLLOW_UP", "QUOTED", "LOST"];
const BOOKING_ORDER: LeadStatus[] = ["BOOKED", "COMPLETED"];

const PRESETS = [
  { label: "Today", val: 1 },
  { label: "7 days", val: 7 },
  { label: "30 days", val: 30 },
  { label: "90 days", val: 90 },
];

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

function Stat({
  label,
  value,
  href,
  hint,
  accent = "text-plum-950",
}: {
  label: string;
  value: string | number;
  href?: string;
  hint?: string;
  accent?: string;
}) {
  const body = (
    <>
      <span className="block truncate text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
        {label}
      </span>
      <p className={`mt-1 font-serif text-xl font-bold leading-tight ${accent}`}>{value}</p>
      {hint && <p className="truncate text-[10px] text-ink-soft">{hint}</p>}
    </>
  );
  const cls = "rounded-xl border border-line bg-white px-3 py-2.5 shadow-xs";
  return href ? (
    <Link href={href} className={`${cls} transition hover:border-gold-400 hover:shadow-lift`}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

function Section({
  title,
  icon,
  href,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-serif text-lg font-bold text-plum-950">
          <span className="grid size-8 place-items-center rounded-lg bg-plum-800 text-gold-300">
            {icon}
          </span>
          {title}
        </h2>
        <Link
          href={href}
          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:text-rose-800"
        >
          <span>View all</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {children}
      </div>
    </section>
  );
}

export default async function Dashboard(props: PageProps<"/admin">) {
  const me = await requireAdmin();
  const sp = await props.searchParams;

  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const todayStr = new Date().toISOString().slice(0, 10);
  const preset = Number(one(sp.days));
  let toStr = todayStr;
  let fromStr: string;
  if (iso.test(one(sp.from) ?? "") && iso.test(one(sp.to) ?? "")) {
    fromStr = one(sp.from)!;
    toStr = one(sp.to)!;
    if (fromStr > toStr) [fromStr, toStr] = [toStr, fromStr];
  } else {
    const d = PRESETS.some((r) => r.val === preset) ? preset : 30;
    fromStr = new Date(new Date(todayStr).getTime() - (d - 1) * 86400000)
      .toISOString()
      .slice(0, 10);
  }
  const activePreset = !one(sp.from)
    ? PRESETS.find((r) => r.val === (PRESETS.some((x) => x.val === preset) ? preset : 30))?.val
    : undefined;

  const stats = await getDashboardStats(new Date(fromStr), new Date(toStr));
  const { leads, bookings, activePros, newApplications } = stats;
  const revenue = bookings.revenue;
  const upcoming = bookings.upcoming;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-plum-950 sm:text-3xl">
            Welcome back, {me.name || "Manager"} 👋
          </h1>
          <p className="mt-1 text-sm text-ink-soft">HerrGlow operations at a glance.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/bookings?unassigned=1"
            className="inline-flex items-center gap-1.5 rounded-xl bg-plum-800 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-plum-900"
          >
            <Zap className="size-4 fill-gold-400 text-gold-400" />
            <span>Assign Beauticians ({bookings.unassigned})</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-white px-3.5 py-2 text-sm font-medium text-plum-900 shadow-soft transition hover:bg-blush-50"
          >
            <ExternalLink className="size-4 text-ink-soft" />
            <span>View Website</span>
          </Link>
        </div>
      </div>

      {sp.denied && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <AlertCircle className="size-5 shrink-0 text-amber-600" />
          <span>Your login role does not have permission to view that section.</span>
        </div>
      )}

      {/* Date filter */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-white p-3 shadow-xs">
        <span className="text-xs font-semibold text-ink-soft">Date range</span>
        {PRESETS.map((r) => (
          <Link
            key={r.val}
            href={`/admin?days=${r.val}`}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
              activePreset === r.val
                ? "bg-plum-800 text-white"
                : "border border-line bg-white text-ink-soft hover:bg-blush-50"
            }`}
          >
            {r.label}
          </Link>
        ))}
        <form action="/admin" className="ml-auto flex flex-wrap items-center gap-2 text-xs">
          <input
            type="date"
            name="from"
            defaultValue={stats.from}
            max={todayStr}
            className="rounded-lg border border-line bg-white px-2 py-1.5"
          />
          <span className="text-ink-soft">to</span>
          <input
            type="date"
            name="to"
            defaultValue={stats.to}
            max={todayStr}
            className="rounded-lg border border-line bg-white px-2 py-1.5"
          />
          <button
            type="submit"
            className="rounded-lg bg-rose-700 px-3 py-1.5 font-semibold text-white hover:bg-rose-800"
          >
            Apply
          </button>
        </form>
      </div>

      {/* Graphs */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4 shadow-xs lg:col-span-2">
          <h3 className="mb-2 text-sm font-bold text-plum-950">Leads &amp; bookings over time</h3>
          <ActivityBars data={stats.series} />
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-white p-4 shadow-xs">
            <h3 className="mb-1 text-sm font-bold text-plum-950">Leads by status</h3>
            <StatusBars
              color="#c9727e"
              data={LEAD_ORDER.map((s) => ({
                name: STATUS_LABEL[s],
                value: leads.byStatus[s] ?? 0,
              }))}
            />
          </div>
        </div>
      </div>

      <Section title="Leads" icon={<Inbox className="size-4" />} href="/admin/leads">
        <Stat label="Total leads" value={leads.total} href="/admin/leads" accent="text-rose-700" />
        {LEAD_ORDER.map((s) => (
          <Stat
            key={s}
            label={STATUS_LABEL[s]}
            value={leads.byStatus[s] ?? 0}
            href={`/admin/leads?status=${s}`}
          />
        ))}
      </Section>

      <Section title="Bookings" icon={<CalendarCheck2 className="size-4" />} href="/admin/bookings">
        <Stat
          label="Total bookings"
          value={bookings.total}
          href="/admin/bookings"
          accent="text-rose-700"
        />
        {BOOKING_ORDER.map((s) => (
          <Stat
            key={s}
            label={STATUS_LABEL[s]}
            value={bookings.byStatus[s] ?? 0}
            href={`/admin/bookings?status=${s}`}
          />
        ))}
        <Stat
          label="Needs beautician"
          value={bookings.unassigned}
          href="/admin/bookings?unassigned=1"
          accent="text-amber-700"
        />
        <Stat label="Upcoming" value={upcoming} hint="Confirmed, from today" />
        <Stat label="Revenue" value={inr(revenue)} hint="Booked + completed" />
      </Section>

      <Section title="Team & Coverage" icon={<Users className="size-4" />} href="/admin/pros">
        <Stat label="Active beauticians" value={activePros} href="/admin/pros" />
        <Stat
          label="New applications"
          value={newApplications}
          href="/admin/applications"
          accent={newApplications > 0 ? "text-amber-700" : "text-plum-950"}
        />
        <Stat
          label="Out-of-area leads"
          value={stats.outOfArea}
          href="/admin/leads?outOfArea=1"
          hint="Outside service zone"
        />
      </Section>

      <section>
        <h2 className="mb-3 font-serif text-lg font-bold text-plum-950">Shortcuts</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/admin/bookings?unassigned=1",
              title: "Assign Beautician",
              text: "Match pending bookings to artists.",
              icon: <UserCheck className="size-5" />,
            },
            {
              href: "/admin/pros",
              title: "Beautician Team",
              text: "Profiles, locations and services.",
              icon: <Users className="size-5" />,
            },
            {
              href: "/admin/services",
              title: "Services & Prices",
              text: "Update rates, packages, duration.",
              icon: <Scissors className="size-5" />,
            },
            {
              href: "/admin/settings",
              title: "Settings",
              text: "Contact details, WhatsApp, hours.",
              icon: <Settings className="size-5" />,
            },
          ].map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="group rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:border-plum-300 hover:shadow-lift"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-blush-50 text-plum-800 transition group-hover:bg-plum-800 group-hover:text-white">
                {c.icon}
              </div>
              <h3 className="mt-3 font-bold text-plum-950">{c.title}</h3>
              <p className="mt-1 text-xs text-ink-soft">{c.text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
