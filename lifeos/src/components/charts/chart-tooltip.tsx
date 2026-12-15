interface Row {
  name: string;
  value: string;
  color: string;
}

/** Shared tooltip surface for Recharts charts. */
export function ChartTooltipCard({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="min-w-36 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-elevated">
      <p className="mb-1.5 font-medium text-navy-900">{title}</p>
      {rows.map((r) => (
        <div key={r.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-500">
            <span className="size-2 rounded-sm" style={{ background: r.color }} aria-hidden />
            {r.name}
          </span>
          <span className="font-medium tabular-nums text-navy-900">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

export function ChartLegend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-slate-500">
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: i.color }} aria-hidden />
          {i.name}
        </li>
      ))}
    </ul>
  );
}
