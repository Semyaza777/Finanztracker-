import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "slate" | "royal" | "amber" | "red" | "emerald" | "violet";

const tones: Record<BadgeTone, string> = {
  slate: "bg-white/[0.07] text-muted",
  royal: "bg-accent/15 text-accent",
  amber: "bg-amber-400/15 text-amber-300",
  red: "bg-red-400/15 text-red-300",
  emerald: "bg-emerald-400/15 text-emerald-300",
  violet: "bg-violet-400/15 text-violet-300",
};

export function Badge({ tone = "slate", children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex shrink-0 items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold", tones[tone], className)}>{children}</span>;
}
