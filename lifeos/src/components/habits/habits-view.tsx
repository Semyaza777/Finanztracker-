"use client";

import { Flame, Pencil, Plus, Repeat } from "lucide-react";
import { toggleHabitCompletion } from "@/components/dashboard/habits-card";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { Button, IconButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CheckButton } from "@/components/ui/checkbox";
import { EmptyState } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/cn";
import { addDays, weekDays } from "@/lib/date";
import { formatDate, percent } from "@/lib/format";
import { habitDoneOn, habitStreak, habitWeekStats } from "@/lib/selectors";
import { useLifeOSData } from "@/store/lifeos-store";

export function HabitsView() {
  const { data, today, update } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const days = weekDays(today);
  const stats = habitWeekStats(data.habits, today);
  const best = data.habits.reduce((m, h) => Math.max(m, habitStreak(h, today)), 0);
  const last30 = Array.from({ length: 30 }, (_, i) => addDays(today, i - 29));

  return (
    <>
      <PageHeader title="Habits" description="Build consistency, one day at a time." actions={<Button onClick={() => open({ kind: "habit" })}><Plus className="size-4" /> New habit</Button>} />

      <div className="mb-4 grid grid-cols-3 gap-3 sm:gap-4">
        <Card className="p-5"><p className="text-xs text-slate-500">This week</p><p className="mt-1 text-2xl font-semibold tabular-nums text-navy-900">{stats.rate}%</p></Card>
        <Card className="p-5"><p className="text-xs text-slate-500">Done today</p><p className="mt-1 text-2xl font-semibold tabular-nums text-navy-900">{stats.doneToday}/{data.habits.length}</p></Card>
        <Card className="p-5"><p className="text-xs text-slate-500">Best streak</p><p className="mt-1 flex items-center gap-1.5 text-2xl font-semibold tabular-nums text-navy-900"><Flame className="size-5 text-amber-600" aria-hidden />{best}d</p></Card>
      </div>

      {data.habits.length === 0 ? (
        <Card><EmptyState icon={<Repeat className="size-5" />} title="No habits yet" description="Start with one small habit you can do every day." action={<Button size="sm" onClick={() => open({ kind: "habit" })}>Add a habit</Button>} /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs text-slate-500">
                  <th scope="col" className="px-5 py-3 text-left font-medium">Habit</th>
                  {days.map((d) => (
                    <th key={d} scope="col" className={cn("w-12 py-3 text-center font-medium", d === today && "text-royal-600")}>
                      <span className="block">{formatDate(d, { weekday: "short" })}</span>
                      <span className="block text-[11px] font-normal">{formatDate(d, { day: "numeric" })}</span>
                    </th>
                  ))}
                  <th scope="col" className="w-40 px-5 py-3 text-left font-medium">This week</th>
                  <th scope="col" className="w-12"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {data.habits.map((h) => {
                  const weekDone = days.filter((d) => habitDoneOn(h, d)).length;
                  const streak = habitStreak(h, today);
                  return (
                    <tr key={h.id} className="border-b border-slate-50 last:border-0">
                      <th scope="row" className="px-5 py-3 text-left font-normal">
                        <p className="font-medium text-navy-900">{h.name}</p>
                        <p className="text-xs text-slate-500">{h.targetPerWeek === 7 ? "Daily" : `${h.targetPerWeek}× / week`}{streak > 0 && ` · ${streak}-day streak`}</p>
                      </th>
                      {days.map((d) => (
                        <td key={d} className="py-3">
                          <div className="flex justify-center">
                            {d > today ? (
                              <span className="size-5 rounded-md border border-dashed border-slate-200" aria-hidden />
                            ) : (
                              <CheckButton
                                checked={habitDoneOn(h, d)}
                                label={`${h.name} on ${formatDate(d, { weekday: "long" })}`}
                                onToggle={() => void update("habits", h.id, { completions: toggleHabitCompletion(h, d) }).catch(() => {})}
                              />
                            )}
                          </div>
                        </td>
                      ))}
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2">
                          <ProgressBar value={percent(weekDone, h.targetPerWeek)} label={`${h.name} weekly target`} tone={weekDone >= h.targetPerWeek ? "emerald" : "royal"} />
                          <span className="text-xs tabular-nums text-slate-500">{weekDone}/{h.targetPerWeek}</span>
                        </div>
                      </td>
                      <td className="pr-3">
                        <IconButton label={`Edit "${h.name}"`} onClick={() => open({ kind: "habit", initial: h })}><Pencil className="size-3.5" /></IconButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {data.habits.length > 0 && (
        <Card className="mt-4 p-5">
          <h2 className="text-[15px] font-semibold text-navy-900">Last 30 days</h2>
          <p className="text-xs text-slate-500">Share of habits completed each day</p>
          <div className="mt-4 grid grid-cols-10 gap-1.5 sm:grid-cols-15 lg:grid-cols-30">
            {last30.map((d) => {
              const done = data.habits.filter((h) => habitDoneOn(h, d)).length;
              const ratio = done / data.habits.length;
              return (
                <div
                  key={d}
                  title={`${formatDate(d, { weekday: "short", month: "short", day: "numeric" })}: ${done}/${data.habits.length}`}
                  className={cn("aspect-square rounded-md", d === today && "ring-2 ring-royal-600 ring-offset-1")}
                  style={{ background: ratio === 0 ? "#f1f5f9" : `rgb(36 85 164 / ${0.2 + ratio * 0.8})` }}
                />
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-slate-500">
            Less
            {[0, 0.25, 0.5, 0.75, 1].map((r) => <span key={r} className="size-3 rounded-sm" style={{ background: r === 0 ? "#f1f5f9" : `rgb(36 85 164 / ${0.2 + r * 0.8})` }} />)}
            More
          </div>
        </Card>
      )}
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
