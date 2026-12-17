"use client";

import { Flame, Plus, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardLink } from "@/components/ui/card";
import { CheckButton } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import { habitDoneOn, habitStreak, habitWeekStats, toggleHabitCompletion } from "@/lib/selectors";
import type { Habit, ISODate } from "@/lib/types";
import { useLifeOS } from "@/store/lifeos-store";

export function HabitsCard({ habits, today, onAdd }: { habits: Habit[]; today: ISODate; onAdd: () => void }) {
  const { update } = useLifeOS();
  const stats = habitWeekStats(habits, today);
  const best = habits.reduce((m, h) => Math.max(m, habitStreak(h, today)), 0);

  return (
    <Card>
      <CardHeader title="Gewohnheiten" description="Heute abhaken" icon={<Repeat className="size-[18px]" />} action={<CardLink href="/habits">Alle</CardLink>} />
      <div className="px-4 pb-2">
        {habits.length === 0 ? (
          <EmptyState compact title="Noch keine Gewohnheiten" action={<Button size="sm" onClick={onAdd}><Plus className="size-4" /> Gewohnheit anlegen</Button>} />
        ) : (
          <>
            <dl className="grid grid-cols-3 gap-2 rounded-xl bg-surface p-3 text-center">
              <div>
                <dt className="text-[11px] text-muted">Heute</dt>
                <dd className="text-[17px] font-semibold text-fg tabular-nums">{stats.doneToday}/{habits.length}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted">Diese Woche</dt>
                <dd className="text-[17px] font-semibold text-fg tabular-nums">{stats.rate} %</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted">Beste Serie</dt>
                <dd className="text-[17px] font-semibold text-fg tabular-nums">{best} {best === 1 ? "Tag" : "Tage"}</dd>
              </div>
            </dl>
            <ul className="mt-1 divide-y divide-line">
              {habits.map((h) => {
                const done = habitDoneOn(h, today);
                const streak = habitStreak(h, today);
                return (
                  <li key={h.id} className="flex min-h-13 items-center gap-3">
                    <CheckButton
                      checked={done}
                      label={`„${h.name}“ heute als ${done ? "offen" : "erledigt"} markieren`}
                      onToggle={() => void update("habits", h.id, { completions: toggleHabitCompletion(h, today) }).catch(() => {})}
                    />
                    <span className={cn("min-w-0 flex-1 truncate text-[15px]", done ? "text-subtle line-through" : "text-fg")}>{h.name}</span>
                    {streak > 0 && (
                      <span className="flex items-center gap-1 text-[13px] text-muted tabular-nums">
                        <Flame className="size-4 text-amber-400" aria-hidden />
                        {streak}
                        <span className="sr-only">{streak === 1 ? "Tag" : "Tage"} in Folge</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </Card>
  );
}
