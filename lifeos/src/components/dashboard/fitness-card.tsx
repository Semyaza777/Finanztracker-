"use client";

import { Dumbbell, HeartPulse } from "lucide-react";
import Link from "next/link";
import { WeeklyBars } from "@/components/charts/weekly-bars";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { formatDate, percent } from "@/lib/format";
import { workoutWeek } from "@/lib/selectors";
import type { ISODate, Workout } from "@/lib/types";

export function FitnessCard({ workouts, today, target, onLog }: { workouts: Workout[]; today: ISODate; target: number; onLog: () => void }) {
  const week = workoutWeek(workouts, today);
  const last = [...workouts].sort((a, b) => b.date.localeCompare(a.date))[0];

  return (
    <Card>
      <CardHeader
        title="Fitness"
        description="This week's activity"
        icon={<HeartPulse className="size-4" />}
        action={
          <Button size="sm" variant="secondary" onClick={onLog}>
            <Dumbbell className="size-3.5" /> Log
          </Button>
        }
      />
      <CardBody>
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Workouts" value={`${week.count}/${target}`} />
          <Stat label="Active min" value={String(week.minutes)} />
          <Stat label="Calories" value={week.calories.toLocaleString("en-US")} />
        </div>
        <ProgressBar value={percent(week.count, target)} label="Weekly workout target" className="mt-3" tone="emerald" />
        <div className="mt-4">
          <WeeklyBars data={week.daily.map((d) => ({ date: d.date, value: d.minutes }))} today={today} unit="Minutes" height={110} />
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500">
            {last ? <>Last: <span className="font-medium text-navy-900">{last.type}</span> · {last.durationMin} min · {formatDate(last.date)}</> : "No workouts logged yet"}
          </span>
          <Link href="/health" className="font-medium text-royal-600 hover:text-royal-700">History →</Link>
        </div>
      </CardBody>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-0.5 text-lg font-semibold tabular-nums text-navy-900">{value}</p>
    </div>
  );
}
