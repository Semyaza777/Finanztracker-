import type { ReactNode } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/card";

export function StatTile({ label, value, detail, icon, href }: { label: string; value: string; detail: ReactNode; icon: ReactNode; href: string }) {
  return (
    <Link href={href} className="group block rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-600">
      <Card className="h-full p-5 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-elevated">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
          <div className="flex size-8 items-center justify-center rounded-lg bg-royal-50 text-royal-600">{icon}</div>
        </div>
        <p className="mt-3 text-2xl font-semibold tracking-tight text-navy-900 tabular-nums">{value}</p>
        <div className="mt-1 text-xs text-slate-500">{detail}</div>
      </Card>
    </Link>
  );
}
