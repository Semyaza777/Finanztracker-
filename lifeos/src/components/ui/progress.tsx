import { cn } from "@/lib/cn";

export function ProgressBar({ value, label, className, tone = "royal" }: {
  value: number;
  label: string;
  className?: string;
  tone?: "royal" | "navy" | "emerald";
}) {
  const color = { royal: "bg-royal-600", navy: "bg-navy-900", emerald: "bg-emerald-600" }[tone];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-1.5 w-full overflow-hidden rounded-full bg-slate-100", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out", color)} style={{ width: `${value}%` }} />
    </div>
  );
}

/** Circular progress ring, used for headline percentages. */
export function ProgressRing({ value, size = 72, label }: { value: number; size?: number; label: string }) {
  const stroke = 7;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-slate-100" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (value / 100) * c}
          className="stroke-royal-600 transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-navy-900">{value}%</span>
    </div>
  );
}
