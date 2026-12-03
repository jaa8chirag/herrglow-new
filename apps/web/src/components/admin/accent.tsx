import type { ReactNode } from "react";
import { cn } from "@herrglow/ui";

/** Colour themes for the leads / bookings screens. */
export type AccentTone = "rose" | "plum" | "gold" | "emerald" | "sky" | "violet" | "red";

const HEAD: Record<AccentTone, string> = {
  rose: "from-rose-100 via-rose-50 to-white border-rose-200 text-rose-900",
  plum: "from-plum-100 via-blush-50 to-white border-plum-200 text-plum-900",
  gold: "from-gold-100 via-amber-50 to-white border-gold-300 text-amber-900",
  emerald: "from-emerald-100 via-emerald-50 to-white border-emerald-200 text-emerald-900",
  sky: "from-sky-100 via-sky-50 to-white border-sky-200 text-sky-900",
  violet: "from-violet-100 via-violet-50 to-white border-violet-200 text-violet-900",
  red: "from-red-100 via-red-50 to-white border-red-200 text-red-900",
};
const ICON: Record<AccentTone, string> = {
  rose: "bg-rose-600 text-white",
  plum: "bg-plum-700 text-white",
  gold: "bg-gold-500 text-white",
  emerald: "bg-emerald-600 text-white",
  sky: "bg-sky-600 text-white",
  violet: "bg-violet-600 text-white",
  red: "bg-red-600 text-white",
};

/** A card with a coloured gradient header and an icon badge. */
export function AccentPanel({
  title,
  icon,
  tone = "plum",
  children,
  className,
  id,
}: {
  title: string;
  icon?: ReactNode;
  tone?: AccentTone;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-white shadow-soft",
        className
      )}
    >
      <div
        className={cn("flex items-center gap-2.5 border-b bg-gradient-to-r px-5 py-3", HEAD[tone])}
      >
        {icon && (
          <span className={cn("grid size-8 place-items-center rounded-lg shadow-xs", ICON[tone])}>
            {icon}
          </span>
        )}
        <h2 className="!text-base font-bold">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

/** Per-status colours used for dots, borders and chips. */
export const STATUS_THEME: Record<
  string,
  { dot: string; border: string; chip: string; ring: string }
> = {
  NEW: {
    dot: "bg-sky-500",
    border: "border-l-sky-500",
    chip: "bg-sky-50 text-sky-800 ring-sky-200",
    ring: "ring-sky-300",
  },
  CONTACTED: {
    dot: "bg-amber-500",
    border: "border-l-amber-500",
    chip: "bg-amber-50 text-amber-800 ring-amber-200",
    ring: "ring-amber-300",
  },
  FOLLOW_UP: {
    dot: "bg-orange-500",
    border: "border-l-orange-500",
    chip: "bg-orange-50 text-orange-800 ring-orange-200",
    ring: "ring-orange-300",
  },
  QUOTED: {
    dot: "bg-violet-500",
    border: "border-l-violet-500",
    chip: "bg-violet-50 text-violet-800 ring-violet-200",
    ring: "ring-violet-300",
  },
  BOOKED: {
    dot: "bg-emerald-500",
    border: "border-l-emerald-500",
    chip: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    ring: "ring-emerald-300",
  },
  COMPLETED: {
    dot: "bg-teal-500",
    border: "border-l-teal-500",
    chip: "bg-teal-50 text-teal-800 ring-teal-200",
    ring: "ring-teal-300",
  },
  LOST: {
    dot: "bg-rose-500",
    border: "border-l-rose-500",
    chip: "bg-rose-50 text-rose-800 ring-rose-200",
    ring: "ring-rose-300",
  },
};
export const themeOf = (s: string) => STATUS_THEME[s] ?? STATUS_THEME.NEW!;
