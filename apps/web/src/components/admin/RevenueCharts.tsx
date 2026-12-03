"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RevenuePoint, RevenueSlice } from "@herrglow/core";

const PLUM = "#4a1f3d";
const ROSE = "#c9727e";
const GOLD = "#a9833c";
const EMERALD = "#059669";
const PALETTE = [PLUM, ROSE, GOLD, "#7c3a6b", "#2563eb", EMERALD, "#d97706", "#6b7280"];

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const short = (n: number) =>
  n >= 10_000_000
    ? `₹${(n / 10_000_000).toFixed(1)}Cr`
    : n >= 100_000
      ? `₹${(n / 100_000).toFixed(1)}L`
      : n >= 1000
        ? `₹${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k`
        : `₹${n}`;

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e8dfe3",
  fontSize: 12,
  boxShadow: "0 8px 24px rgba(59,23,49,.12)",
};

function Empty() {
  return (
    <div className="grid h-full min-h-40 place-items-center text-xs text-ink-soft">
      No data for this period yet.
    </div>
  );
}

export function TrendChart({ data }: { data: RevenuePoint[] }) {
  if (!data.some((d) => d.revenue > 0)) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={PLUM} stopOpacity={0.35} />
            <stop offset="100%" stopColor={PLUM} stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gCol" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={EMERALD} stopOpacity={0.3} />
            <stop offset="100%" stopColor={EMERALD} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee6ea" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={short}
          width={52}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, n) => [inr(Number(v)), n === "revenue" ? "Booked value" : "Collected"]}
        />
        <Legend
          formatter={(v) => (v === "revenue" ? "Booked value" : "Collected")}
          wrapperStyle={{ fontSize: 12 }}
        />
        <Area type="monotone" dataKey="revenue" stroke={PLUM} strokeWidth={2.5} fill="url(#gRev)" />
        <Area
          type="monotone"
          dataKey="collected"
          stroke={EMERALD}
          strokeWidth={2}
          fill="url(#gCol)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BookingsBar({ data }: { data: RevenuePoint[] }) {
  if (!data.some((d) => d.bookings > 0)) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee6ea" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          minTickGap={24}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={28}
        />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, "Bookings"]} />
        <Bar dataKey="bookings" fill={ROSE} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function HorizontalBars({ data, color = PLUM }: { data: RevenueSlice[]; color?: string }) {
  if (data.length === 0) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 42)}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee6ea" horizontal={false} />
        <XAxis
          type="number"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={short}
        />
        <YAxis
          type="category"
          dataKey="name"
          width={130}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: string) => (v.length > 20 ? `${v.slice(0, 19)}…` : v)}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, _n, p) => [
            `${inr(Number(v))}${p?.payload?.count ? ` · ${p.payload.count} bookings` : ""}`,
            "Revenue",
          ]}
        />
        <Bar dataKey="value" fill={color} radius={[0, 6, 6, 0]} barSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data }: { data: RevenueSlice[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <Empty />;
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <div className="relative h-52 w-52 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(Number(v))} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="font-serif text-lg font-bold text-plum-950">{short(total)}</p>
            <p className="text-[10px] uppercase tracking-wider text-ink-soft">total</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2 text-xs">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-ink">
              <span
                className="size-2.5 rounded-full"
                style={{ background: PALETTE[i % PALETTE.length] }}
              />
              {d.name}
            </span>
            <span className="font-semibold text-plum-950">
              {inr(d.value)}{" "}
              <span className="font-normal text-ink-soft">
                ({Math.round((d.value / total) * 100)}%)
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function WeekdayBars({ data }: { data: RevenueSlice[] }) {
  if (!data.some((d) => d.value > 0)) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee6ea" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          tickFormatter={short}
          width={48}
        />
        <Tooltip
          contentStyle={tooltipStyle}
          formatter={(v, _n, p) => [
            `${inr(Number(v))} · ${p?.payload?.count ?? 0} bookings`,
            "Revenue",
          ]}
        />
        <Bar dataKey="value" fill={GOLD} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function FunnelBars({ data }: { data: RevenueSlice[] }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const first = data[0]?.value ?? 0;
  return (
    <ul className="space-y-3">
      {data.map((d, i) => (
        <li key={d.name}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-ink">{d.name}</span>
            <span className="font-semibold text-plum-950">
              {d.value}
              {i > 0 && first > 0 && (
                <span className="ml-1.5 font-normal text-ink-soft">
                  ({Math.round((d.value / first) * 100)}%)
                </span>
              )}
            </span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-blush-100">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(d.value / max) * 100}%`,
                background: PALETTE[i % PALETTE.length],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
