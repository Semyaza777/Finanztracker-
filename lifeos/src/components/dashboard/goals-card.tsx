"use client";

import { Plus, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardLink } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressBar } from "@/components/ui/progress";
import { formatNumber, percent } from "@/lib/format";
import type { Goal } from "@/lib/types";

export function GoalsCard({ goals, onAdd, onEdit }: { goals: Goal[]; onAdd: () => void; onEdit: (g: Goal) => void }) {
  const active = goals.filter((g) => g.current < g.target).sort((a, b) => a.deadline.localeCompare(b.deadline));
  return (
    <Card>
      <CardHeader title="Meine Ziele" description={`${active.length} aktiv`} icon={<Target className="size-[18px]" />} action={<CardLink href="/goals">Alle</CardLink>} />
      <div className="px-4 pb-3">
        {active.length === 0 ? (
          <EmptyState compact title="Keine aktiven Ziele" action={<Button size="sm" onClick={onAdd}><Plus className="size-4" /> Ziel erstellen</Button>} />
        ) : (
          <ul className="divide-y divide-line">
            {active.slice(0, 4).map((g) => {
              const pct = percent(g.current, g.target);
              return (
                <li key={g.id}>
                  <button type="button" onClick={() => onEdit(g)} className="w-full py-3 text-left active:opacity-60">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-[15px] text-fg">{g.title}</p>
                      <span className="text-[15px] font-semibold text-fg tabular-nums">{pct} %</span>
                    </div>
                    <ProgressBar value={pct} label={`Fortschritt ${g.title}`} className="mt-2" />
                    <p className="mt-1.5 text-[13px] text-muted tabular-nums">
                      {formatNumber(g.current)} von {formatNumber(g.target)} {g.unit}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Card>
  );
}
