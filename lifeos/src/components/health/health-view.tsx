"use client";

import { Activity, Bike, Dumbbell, Flame, Footprints, PersonStanding, Plus, Timer, Waves } from "lucide-react";
import { WeeklyBars } from "@/components/charts/weekly-bars";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressBar } from "@/components/ui/progress";
import { formatDate, formatNumber, percent } from "@/lib/format";
import { WORKOUT_LABELS } from "@/lib/options";
import { workoutWeek } from "@/lib/selectors";
import type { WorkoutType } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

const ICONS: Record<WorkoutType, typeof Activity> = { Run: Activity, Strength: Dumbbell, Cycling: Bike, Yoga: PersonStanding, Swim: Waves, Walk: Footprints };

export function HealthView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const week = workoutWeek(data.workouts, today);
  const target = data.settings.weeklyWorkoutTarget;
  const history = [...data.workouts].sort((a, b) => b.date.localeCompare(a.date));

  const tiles = [
    { icon: Dumbbell, label: "Trainings", value: `${week.count}/${target}` },
    { icon: Timer, label: "Aktive Minuten", value: String(week.minutes) },
    { icon: Flame, label: "Kalorien", value: formatNumber(week.calories) },
    { icon: Activity, label: "Einträge gesamt", value: String(data.workouts.length) },
  ];

  return (
    <>
      <MobileHeader
        title="Gesundheit & Fitness"
        back={{ href: "/profile", label: "Profil" }}
        actions={
          <IconButton label="Training eintragen" onClick={() => open({ kind: "workout" })} className="bg-primary text-white hover:bg-primary-hover hover:text-white">
            <Plus className="size-5" />
          </IconButton>
        }
      />
      <div className="grid grid-cols-2 gap-3">
        {tiles.map(({ icon: Icon, label, value }) => (
          <Card key={label} className="p-4">
            <p className="flex items-center gap-1.5 text-[13px] text-muted"><Icon className="size-4 text-accent" aria-hidden />{label}</p>
            <p className="mt-1 text-2xl font-bold text-fg tabular-nums">{value}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-4">
        <CardHeader title="Diese Woche" description={`${percent(week.count, target)} % deines Wochenziels · Minuten pro Tag`} />
        <CardBody>
          <ProgressBar value={percent(week.count, target)} label="Wochenziel Training" tone="emerald" className="mb-3" />
          <WeeklyBars data={week.daily.map((d) => ({ date: d.date, value: d.minutes }))} today={today} unit="Minuten" height={150} />
        </CardBody>
      </Card>

      <Card className="mt-4">
        <CardHeader title="Verlauf" description={`${history.length} Einheiten`} />
        <div className="px-4 pb-2">
          {history.length === 0 ? (
            <EmptyState compact title="Noch keine Trainings" action={<Button size="sm" onClick={() => open({ kind: "workout" })}>Training eintragen</Button>} />
          ) : (
            <ul className="divide-y divide-line">
              {history.map((w) => {
                const Icon = ICONS[w.type];
                return (
                  <li key={w.id}>
                    <button type="button" onClick={() => open({ kind: "workout", initial: w })} className="flex min-h-15 w-full items-center gap-3 py-2.5 text-left active:opacity-60">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent"><Icon className="size-[18px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] text-fg">{WORKOUT_LABELS[w.type]}</span>
                        <span className="block truncate text-[13px] text-muted">{formatDate(w.date, { weekday: "short", day: "numeric", month: "short" })}{w.notes ? ` · ${w.notes}` : ""}</span>
                      </span>
                      <span className="text-right tabular-nums">
                        <span className="block text-[15px] font-semibold text-fg">{w.durationMin} Min.</span>
                        <span className="block text-[13px] text-muted">{w.calories} kcal</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
