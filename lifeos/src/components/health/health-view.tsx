"use client";

import { Activity, Bike, Dumbbell, Flame, Footprints, PersonStanding, Plus, Timer, Waves } from "lucide-react";
import { WeeklyBars } from "@/components/charts/weekly-bars";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar } from "@/components/ui/progress";
import { formatDate, percent } from "@/lib/format";
import { workoutWeek } from "@/lib/selectors";
import type { WorkoutType } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

const ICONS: Record<WorkoutType, typeof Activity> = {
  Run: Activity,
  Strength: Dumbbell,
  Cycling: Bike,
  Yoga: PersonStanding,
  Swim: Waves,
  Walk: Footprints,
};

export function HealthView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const week = workoutWeek(data.workouts, today);
  const target = data.settings.weeklyWorkoutTarget;
  const history = [...data.workouts].sort((a, b) => b.date.localeCompare(a.date));
  const byType = Object.entries(
    data.workouts.reduce<Record<string, number>>((acc, w) => ({ ...acc, [w.type]: (acc[w.type] ?? 0) + w.durationMin }), {}),
  ).sort((a, b) => b[1] - a[1]);
  const maxType = byType[0]?.[1] ?? 1;

  return (
    <>
      <PageHeader title="Health & Fitness" description="Log workouts and keep an eye on your weekly activity." actions={<Button onClick={() => open({ kind: "workout" })}><Plus className="size-4" /> Log workout</Button>} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Tile icon={<Dumbbell className="size-4" />} label="Workouts" value={`${week.count}/${target}`} />
        <Tile icon={<Timer className="size-4" />} label="Active minutes" value={String(week.minutes)} />
        <Tile icon={<Flame className="size-4" />} label="Calories" value={week.calories.toLocaleString("en-US")} />
        <Tile icon={<Activity className="size-4" />} label="Total logged" value={String(data.workouts.length)} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Active minutes this week" description={`${percent(week.count, target)}% of your weekly workout target`} />
          <CardBody>
            <ProgressBar value={percent(week.count, target)} label="Weekly workout target" tone="emerald" className="mb-4" />
            <WeeklyBars data={week.daily.map((d) => ({ date: d.date, value: d.minutes }))} today={today} unit="Minutes" height={220} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Time by activity" description="All logged workouts" />
          <CardBody>
            {byType.length === 0 ? (
              <EmptyState compact title="No data yet" />
            ) : (
              <ul className="space-y-3">
                {byType.map(([type, min]) => {
                  const Icon = ICONS[type as WorkoutType];
                  return (
                    <li key={type}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-navy-900"><Icon className="size-3.5 text-royal-600" aria-hidden />{type}</span>
                        <span className="tabular-nums text-slate-500">{min} min</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-royal-600" style={{ width: `${(min / maxType) * 100}%` }} /></div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Workout history" description={`${history.length} sessions`} />
        <CardBody>
          {history.length === 0 ? (
            <EmptyState title="No workouts yet" description="Log your first session to start tracking." action={<Button size="sm" onClick={() => open({ kind: "workout" })}>Log workout</Button>} />
          ) : (
            <ul className="-mx-2 divide-y divide-slate-100">
              {history.map((w) => {
                const Icon = ICONS[w.type];
                return (
                  <li key={w.id}>
                    <button type="button" onClick={() => open({ kind: "workout", initial: w })} className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-slate-50">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-royal-50 text-royal-600"><Icon className="size-4" /></div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-navy-900">{w.type}</p>
                        <p className="truncate text-xs text-slate-500">{formatDate(w.date, { weekday: "short", month: "short", day: "numeric" })}{w.notes ? ` · ${w.notes}` : ""}</p>
                      </div>
                      <div className="text-right text-xs tabular-nums">
                        <p className="font-medium text-navy-900">{w.durationMin} min</p>
                        <p className="text-slate-500">{w.calories} kcal</p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </CardBody>
      </Card>
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}

function Tile({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</p>
        <span className="text-royal-600">{icon}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-navy-900">{value}</p>
    </Card>
  );
}
