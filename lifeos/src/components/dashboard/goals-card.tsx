"use client";

import { Target } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressBar } from "@/components/ui/progress";
import { daysBetween } from "@/lib/date";
import { percent } from "@/lib/format";
import { goalMeta } from "@/lib/options";
import type { Goal, ISODate } from "@/lib/types";

export function GoalsCard({ goals, today, onAdd, onEdit }: { goals: Goal[]; today: ISODate; onAdd: () => void; onEdit: (g: Goal) => void }) {
  const active = goals.filter((g) => g.current < g.target).sort((a, b) => a.deadline.localeCompare(b.deadline)).slice(0, 4);
  return (
    <Card>
      <CardHeader
        title="Active goals"
        description={`${goals.filter((g) => g.current < g.target).length} in progress`}
        icon={<Target className="size-4" />}
        action={<Link href="/goals" className="text-xs font-medium text-royal-600 hover:text-royal-700">All goals →</Link>}
      />
      <CardBody>
        {active.length === 0 ? (
          <EmptyState compact title="No active goals" description="Set a goal to start tracking progress." action={<Button size="sm" onClick={onAdd}>Add a goal</Button>} />
        ) : (
          <ul className="space-y-1">
            {active.map((g) => {
              const pct = percent(g.current, g.target);
              const left = daysBetween(today, g.deadline);
              const meta = goalMeta(g.category);
              return (
                <li key={g.id}>
                  <button type="button" onClick={() => onEdit(g)} className="-mx-2 w-[calc(100%+1rem)] rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-slate-50">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-navy-900">{g.title}</p>
                      <span className="text-sm font-semibold tabular-nums text-navy-900">{pct}%</span>
                    </div>
                    <ProgressBar value={pct} label={`${g.title} progress`} />
                    <div className="mt-1.5 flex items-center justify-between text-xs text-slate-500">
                      <span className="flex items-center gap-2">
                        <Badge tone={meta.tone}>{meta.label}</Badge>
                        <span className="tabular-nums">{g.current.toLocaleString("en-US")} / {g.target.toLocaleString("en-US")} {g.unit}</span>
                      </span>
                      <span className={left < 0 ? "text-red-600" : ""}>{left < 0 ? "Past due" : `${left}d left`}</span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}
