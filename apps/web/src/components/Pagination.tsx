import Link from "next/link";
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

/**
 * Link-based pager (works in server components). `params` are the other query
 * params to keep (q, status, …); `page` is added/removed automatically.
 */
export function Pagination({
  page,
  pages,
  total,
  size = 15,
  params = {},
  basePath = "",
  className,
}: {
  page: number;
  pages: number;
  total?: number;
  size?: number;
  params?: Record<string, string | undefined>;
  basePath?: string;
  className?: string;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return `${basePath}${qs ? `?${qs}` : "?"}`;
  };
  const btn =
    "inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg border px-3 text-sm font-medium transition";
  const from = total != null ? (page - 1) * size + 1 : null;
  const to = total != null ? Math.min(page * size, total) : null;
  return (
    <nav
      aria-label="Pagination"
      className={cn("mt-5 flex flex-wrap items-center justify-between gap-3", className)}
    >
      {total != null ? (
        <p className="text-sm text-ink-soft">
          Showing {from}–{to} of {total}
        </p>
      ) : (
        <span />
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            className={cn(btn, "border-line bg-white hover:bg-blush-100")}
          >
            ← Prev
          </Link>
        ) : (
          <span className={cn(btn, "border-line text-ink-soft/50")}>← Prev</span>
        )}
        {windowed(page, pages).map((n, i) =>
          n === "…" ? (
            <span key={`e${i}`} className="px-1 text-ink-soft">
              …
            </span>
          ) : (
            <Link
              key={n}
              href={href(n)}
              aria-current={n === page ? "page" : undefined}
              className={cn(
                btn,
                n === page
                  ? "border-plum-700 bg-plum-700 text-ivory"
                  : "border-line bg-white hover:bg-blush-100"
              )}
            >
              {n}
            </Link>
          )
        )}
        {page < pages ? (
          <Link
            href={href(page + 1)}
            className={cn(btn, "border-line bg-white hover:bg-blush-100")}
          >
            Next →
          </Link>
        ) : (
          <span className={cn(btn, "border-line text-ink-soft/50")}>Next →</span>
        )}
      </div>
    </nav>
  );
}
