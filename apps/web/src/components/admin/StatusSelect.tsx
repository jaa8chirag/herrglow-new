"use client";

import { useRef, useTransition } from "react";
import { cn } from "@herrglow/ui";

/** Status dropdown that saves as soon as a value is picked (no separate Update button). */
export function StatusSelect({
  id,
  current,
  options,
  action,
  className,
}: {
  id: string;
  current: string;
  options: { value: string; label: string }[];
  action: (fd: FormData) => Promise<void>;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={(fd) => start(() => action(fd))} className="flex items-center gap-1.5">
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={current}
        disabled={pending}
        onChange={() => form.current?.requestSubmit()}
        aria-label="Change status"
        className={cn(
          "min-h-7 rounded-lg border border-line bg-white px-2 py-0.5 text-xs font-medium text-plum-950 focus:border-rose-600 focus:outline-none disabled:opacity-60",
          className
        )}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {pending && <span className="text-[10px] text-ink-soft">Saving…</span>}
    </form>
  );
}
