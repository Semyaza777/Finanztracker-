import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "slate" | "royal" | "amber" | "red" | "emerald" | "violet";

const tones: Record<BadgeTone, string> = {
  slate: "bg-slate-100 text-slate-600",
  royal: "bg-royal-50 text-royal-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
  emerald: "bg-emerald-50 text-emerald-700",
  violet: "bg-violet-50 text-violet-700",
};

export function Badge({ tone = "slate", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium", tones[tone], className)}>{children}</span>;
}
