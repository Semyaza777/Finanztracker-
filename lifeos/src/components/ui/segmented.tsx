"use client";

import { cn } from "@/lib/cn";

export function Segmented<T extends string>({ value, onChange, options, label, className }: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  label: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={cn("flex w-full gap-1 overflow-x-auto rounded-xl bg-surface p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold whitespace-nowrap transition-all",
            value === o.value ? "bg-raised text-fg shadow-sm" : "text-muted active:text-fg",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="text-xs font-medium text-subtle tabular-nums">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
