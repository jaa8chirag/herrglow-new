"use client";

import { Children, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@herrglow/ui";

function windowed(page: number, pages: number): (number | "…")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const nums = [...set].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

/** Client-side pager for a list of cards (15 per page). Resets to page 1 when the list changes. */
export function PaginatedGrid({
  children,
  size = 15,
  className,
  resetKey,
}: {
  children: ReactNode;
  size?: number;
  className?: string;
  /** change this (e.g. filter string) to jump back to page 1 */
  resetKey?: string;
}) {
  const items = Children.toArray(children);
  const pages = Math.max(1, Math.ceil(items.length / size));
  const [page, setPage] = useState(1);
  const top = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => setPage(1), [resetKey, items.length]);
  const current = Math.min(page, pages);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    top.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [current]);

  const btn =
    "inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition disabled:opacity-40 disabled:pointer-events-none";
  return (
    <div ref={top} className="scroll-mt-28">
      <div className={className}>{items.slice((current - 1) * size, current * size)}</div>
      {pages > 1 && (
        <nav
          aria-label="Pagination"
          className="mt-8 flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
            className={cn(btn, "border-line bg-white hover:bg-blush-100")}
          >
            ← Prev
          </button>
          {windowed(current, pages).map((n, i) =>
            n === "…" ? (
              <span key={`e${i}`} className="px-1 text-ink-soft">
                …
              </span>
            ) : (
              <button
                key={n}
                type="button"
                aria-current={n === current ? "page" : undefined}
                onClick={() => setPage(n)}
                className={cn(
                  btn,
                  n === current
                    ? "border-plum-700 bg-plum-700 text-ivory"
                    : "border-line bg-white hover:bg-blush-100"
                )}
              >
                {n}
              </button>
            )
          )}
          <button
            type="button"
            disabled={current === pages}
            onClick={() => setPage(current + 1)}
            className={cn(btn, "border-line bg-white hover:bg-blush-100")}
          >
            Next →
          </button>
        </nav>
      )}
    </div>
  );
}
