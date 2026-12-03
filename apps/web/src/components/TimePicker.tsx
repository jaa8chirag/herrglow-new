"use client";

import { useState } from "react";
import { cn } from "@herrglow/ui";

const HOURS = Array.from({ length: 12 }, (_, i) => i + 1);
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

const sel =
  "min-h-12 w-full rounded-2xl border border-line bg-white px-3 py-2.5 text-[0.95rem] text-ink focus:border-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-600/20 transition";

/** Split "17:30" into 12-hour parts. */
function parts(v: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(v);
  if (!m) return { h: "", m: "", ap: "" as "" | "AM" | "PM" };
  const h24 = Number(m[1]);
  const min = MINUTES.includes(m[2]!)
    ? m[2]!
    : String((Math.round(Number(m[2]) / 5) * 5) % 60).padStart(2, "0");
  return { h: String(h24 % 12 || 12), m: min, ap: (h24 >= 12 ? "PM" : "AM") as "AM" | "PM" };
}

/**
 * 12-hour time picker (hour · minute · AM/PM) that always shows AM/PM regardless of the
 * browser or phone's locale. Value in/out is 24-hour "HH:MM" (or "" when empty).
 * With `name`, it also renders a hidden input so it works inside plain <form action>.
 */
export function TimePicker({
  value,
  onChange,
  name,
  id,
  className,
}: {
  value?: string;
  onChange?: (v: string) => void;
  name?: string;
  id?: string;
  className?: string;
}) {
  const [inner, setInner] = useState(value ?? "");
  // controlled when onChange is given, otherwise `value` is just the initial value
  const v = onChange ? (value ?? "") : inner;
  const p = parts(v);

  const emit = (h: string, m: string, ap: string) => {
    // nothing chosen yet -> keep empty; otherwise fill the missing bits with sensible defaults
    if (!h && !m && !ap) {
      setInner("");
      onChange?.("");
      return;
    }
    const hh = Number(h || "12") % 12;
    const h24 = (ap || "PM") === "PM" ? hh + 12 : hh;
    const out = `${String(h24).padStart(2, "0")}:${m || "00"}`;
    setInner(out);
    onChange?.(out);
  };

  return (
    <div className={cn("grid grid-cols-[1fr_1fr_1fr] gap-2", className)}>
      {name && <input type="hidden" name={name} value={v} />}
      <select
        id={id}
        aria-label="Hour"
        value={p.h}
        onChange={(e) => emit(e.target.value, p.m, p.ap)}
        className={sel}
      >
        <option value="">Hour</option>
        {HOURS.map((h) => (
          <option key={h} value={String(h)}>
            {h}
          </option>
        ))}
      </select>
      <select
        aria-label="Minute"
        value={p.m}
        onChange={(e) => emit(p.h, e.target.value, p.ap)}
        className={sel}
      >
        <option value="">Min</option>
        {MINUTES.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
      <select
        aria-label="AM or PM"
        value={p.ap}
        onChange={(e) => emit(p.h, p.m, e.target.value)}
        className={sel}
      >
        <option value="">AM/PM</option>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}
