interface Row {
  name: string;
  value: string;
  color: string;
}

/** Shared tooltip surface for Recharts charts. Text stays in text colors; the swatch carries identity. */
export function ChartTooltipCard({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="min-w-36 rounded-xl border border-line-strong bg-raised px-3 py-2 text-xs shadow-elevated">
      <p className="mb-1.5 font-semibold text-fg">{title}</p>
      {rows.map((r) => (
        <div key={r.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-muted">
            <span className="size-2 rounded-sm" style={{ background: r.color }} aria-hidden />
            {r.name}
          </span>
          <span className="font-semibold text-fg tabular-nums">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

export function ChartLegend({ items }: { items: { name: string; color: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-muted">
      {items.map((i) => (
        <li key={i.name} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ background: i.color }} aria-hidden />
          {i.name}
        </li>
      ))}
    </ul>
  );
}
