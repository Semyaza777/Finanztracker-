import { cn } from "@/lib/cn";

type Tone = "royal" | "emerald" | "amber";
const fills: Record<Tone, string> = { royal: "bg-accent", emerald: "bg-emerald-400", amber: "bg-amber-400" };

export function ProgressBar({ value, label, className, tone = "royal" }: { value: number; label: string; className?: string; tone?: Tone }) {
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className={cn("h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]", className)}>
      <div className={cn("h-full rounded-full transition-[width] duration-500 ease-out", fills[tone])} style={{ width: `${value}%` }} />
    </div>
  );
}

/** Circular progress ring for headline percentages. */
export function ProgressRing({ value, size = 72, stroke = 7, label, children }: { value: number; size?: number; stroke?: number; label: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} role="img" aria-label={`${label}: ${value} %`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-white/[0.08]" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (value / 100) * c}
          className="stroke-accent transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children ?? <span className="text-sm font-semibold text-fg tabular-nums">{value} %</span>}</div>
    </div>
  );
}
