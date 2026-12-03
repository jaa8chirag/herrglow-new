"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e8dfe3",
  fontSize: 12,
  boxShadow: "0 8px 24px rgba(59,23,49,.12)",
};

export function ActivityBars({
  data,
}: {
  data: { label: string; leads: number; bookings: number }[];
}) {
  if (!data.some((d) => d.leads || d.bookings)) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={240}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee6ea" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          minTickGap={20}
        />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={28}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(201,114,126,.08)" }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="leads" name="Leads" fill="#c9727e" radius={[5, 5, 0, 0]} />
        <Bar dataKey="bookings" name="Bookings" fill="#4a1f3d" radius={[5, 5, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function StatusBars({
  data,
  color,
}: {
  data: { name: string; value: number }[];
  color: string;
}) {
  if (!data.some((d) => d.value)) return <Empty />;
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#eee6ea" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
        <YAxis
          allowDecimals={false}
          tick={{ fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={28}
        />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(74,31,61,.06)" }} />
        <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={color} fillOpacity={1 - i * 0.12} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

function Empty() {
  return (
    <div className="grid h-40 place-items-center text-xs text-ink-soft">
      No data in this date range.
    </div>
  );
}
