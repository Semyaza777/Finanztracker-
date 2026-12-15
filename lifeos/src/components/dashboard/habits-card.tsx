"use client";

import { Flame, Repeat } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { CheckButton } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressRing } from "@/components/ui/progress";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { habitDoneOn, habitStreak, habitWeekStats } from "@/lib/selectors";
import type { Habit, ISODate } from "@/lib/types";
import { useLifeOS } from "@/store/lifeos-store";

export function toggleHabitCompletion(habit: Habit, date: ISODate): ISODate[] {
  return habitDoneOn(habit, date) ? habit.completions.filter((d) => d !== date) : [...habit.completions, date];
}

export function HabitsCard({ habits, today, onAdd }: { habits: Habit[]; today: ISODate; onAdd: () => void }) {
  const { update } = useLifeOS();
  const stats = habitWeekStats(habits, today);

  return (
    <Card>
      <CardHeader
        title="Habits"
        description={`${stats.doneToday} of ${habits.length} done today`}
        icon={<Repeat className="size-4" />}
        action={<Link href="/habits" className="text-xs font-medium text-royal-600 hover:text-royal-700">Manage →</Link>}
      />
      <CardBody>
        {habits.length === 0 ? (
          <EmptyState compact title="No habits yet" description="Small daily actions add up." action={<Button size="sm" onClick={onAdd}>Add a habit</Button>} />
        ) : (
          <>
            <div className="flex items-center gap-5 rounded-xl bg-slate-50 p-3">
              <ProgressRing value={stats.rate} label="Weekly habit completion" size={64} />
              <div className="flex-1">
                <p className="text-xs text-slate-500">Completion this week</p>
                <div className="mt-2 flex items-end justify-between gap-1" aria-hidden>
                  {stats.daily.map((d) => (
                    <div key={d.date} className="flex flex-1 flex-col items-center gap-1">
                      <div className="flex h-8 w-full max-w-4 items-end overflow-hidden rounded bg-slate-200/70">
                        <div
                          className={cn("w-full rounded transition-all duration-500", d.date === today ? "bg-royal-600" : "bg-royal-500/60")}
                          style={{ height: d.future || !d.total ? 0 : `${(d.done / d.total) * 100}%` }}
                        />
                      </div>
                      <span className={cn("text-[10px]", d.date === today ? "font-semibold text-royal-600" : "text-slate-400")}>
                        {formatDate(d.date, { weekday: "narrow" })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <ul className="mt-3 space-y-0.5">
              {habits.map((h) => {
                const done = habitDoneOn(h, today);
                const streak = habitStreak(h, today);
                return (
                  <li key={h.id} className="flex items-center gap-3 rounded-lg py-1.5">
                    <CheckButton
                      checked={done}
                      label={`Mark "${h.name}" as ${done ? "not done" : "done"} today`}
                      onToggle={() => void update("habits", h.id, { completions: toggleHabitCompletion(h, today) }).catch(() => {})}
                    />
                    <span className={cn("flex-1 truncate text-sm", done ? "text-slate-400" : "text-navy-900")}>{h.name}</span>
                    {streak > 0 && (
                      <span className="flex items-center gap-1 text-xs text-slate-500 tabular-nums" title={`${streak}-day streak`}>
                        <Flame className="size-3.5 text-amber-600" aria-hidden />
                        {streak}
                        <span className="sr-only">day streak</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </CardBody>
    </Card>
  );
}
