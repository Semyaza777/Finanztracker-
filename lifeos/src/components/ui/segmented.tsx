"use client";

import { cn } from "@/lib/cn";

export function Segmented<T extends string>({ value, onChange, options, label }: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          type="button"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all",
            value === o.value ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-navy-900",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="text-xs text-slate-400 tabular-nums">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
