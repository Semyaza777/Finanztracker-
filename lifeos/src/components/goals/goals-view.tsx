"use client";

import { Minus, Pencil, Plus, Target, Trophy } from "lucide-react";
import { useState } from "react";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { daysBetween } from "@/lib/date";
import { formatDate, percent } from "@/lib/format";
import { goalMeta } from "@/lib/options";
import type { Goal } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

type Filter = "active" | "completed" | "all";

export function GoalsView() {
  const { data, today, update } = useLifeOSData();
  const toast = useToast();
  const { dialog, open, close } = useEntityDialogs();
  const [filter, setFilter] = useState<Filter>("active");

  const isDone = (g: Goal) => g.current >= g.target;
  const goals = data.goals.filter((g) => (filter === "all" ? true : filter === "completed" ? isDone(g) : !isDone(g))).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const overall = data.goals.length ? Math.round(data.goals.reduce((s, g) => s + percent(g.current, g.target), 0) / data.goals.length) : 0;

  /** Steps progress by ~5% of the target, rounded to a sensible number. */
  function step(goal: Goal, dir: 1 | -1) {
    const inc = Math.max(1, Math.round(goal.target / 20));
    const next = Math.min(goal.target, Math.max(0, goal.current + dir * inc));
    void update("goals", goal.id, { current: next }).then(() => {
      if (next >= goal.target && goal.current < goal.target) toast.show({ message: `Goal reached: ${goal.title} 🎉` });
    }, () => {});
  }

  return (
    <>
      <PageHeader title="Goals" description="Define what matters and track your progress." actions={<Button onClick={() => open({ kind: "goal" })}><Plus className="size-4" /> New goal</Button>} />

      <Card className="mb-4 flex flex-wrap items-center gap-6 p-5">
        <ProgressRing value={overall} label="Average progress" size={76} />
        <div className="grid flex-1 grid-cols-3 gap-4">
          <Summary label="Total goals" value={data.goals.length} />
          <Summary label="In progress" value={data.goals.filter((g) => !isDone(g)).length} />
          <Summary label="Completed" value={data.goals.filter(isDone).length} />
        </div>
      </Card>

      <Segmented
        label="Filter goals"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "active", label: "Active" },
          { value: "completed", label: "Completed" },
          { value: "all", label: "All" },
        ]}
      />

      {goals.length === 0 ? (
        <Card className="mt-4">
          <EmptyState icon={<Target className="size-5" />} title={filter === "completed" ? "No completed goals yet" : "No goals here"} description="Goals give your days direction." action={<Button size="sm" onClick={() => open({ kind: "goal" })}>Create a goal</Button>} />
        </Card>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((g) => {
            const pct = percent(g.current, g.target);
            const left = daysBetween(today, g.deadline);
            const meta = goalMeta(g.category);
            return (
              <Card key={g.id} className="flex flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                  <IconButton label={`Edit "${g.title}"`} onClick={() => open({ kind: "goal", initial: g })}><Pencil className="size-3.5" /></IconButton>
                </div>
                <h3 className="mt-2 font-semibold text-navy-900">{g.title}</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Due {formatDate(g.deadline, { month: "short", day: "numeric", year: "numeric" })}
                  {isDone(g) ? "" : left < 0 ? " · past due" : ` · ${left} days left`}
                </p>
                <div className="mt-5 flex items-end justify-between">
                  <p className="text-2xl font-semibold tabular-nums text-navy-900">
                    {g.current.toLocaleString("en-US")}
                    <span className="text-sm font-normal text-slate-500"> / {g.target.toLocaleString("en-US")} {g.unit}</span>
                  </p>
                  {isDone(g) ? <Trophy className="size-5 text-amber-600" aria-label="Completed" /> : <span className="text-sm font-semibold text-royal-600">{pct}%</span>}
                </div>
                <ProgressBar value={pct} label={`${g.title} progress`} className="mt-2" tone={isDone(g) ? "emerald" : "royal"} />
                <div className="mt-4 flex gap-2">
                  <Button size="sm" variant="secondary" className="flex-1" disabled={g.current <= 0} onClick={() => step(g, -1)} aria-label={`Decrease progress of "${g.title}"`}><Minus className="size-3.5" /></Button>
                  <Button size="sm" variant="secondary" className="flex-1" disabled={isDone(g)} onClick={() => step(g, 1)} aria-label={`Increase progress of "${g.title}"`}><Plus className="size-3.5" /> Progress</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}

function Summary({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-semibold tabular-nums text-navy-900">{value}</p>
    </div>
  );
}
