"use client";

import { Minus, Plus, Target, Trophy } from "lucide-react";
import { useState } from "react";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressBar, ProgressRing } from "@/components/ui/progress";
import { Segmented } from "@/components/ui/segmented";
import { useToast } from "@/components/ui/toast";
import { daysBetween } from "@/lib/date";
import { formatDate, formatNumber, percent } from "@/lib/format";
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

  /** Steps progress by ~5 % of the target. */
  function step(goal: Goal, dir: 1 | -1) {
    const inc = Math.max(1, Math.round(goal.target / 20));
    const next = Math.min(goal.target, Math.max(0, goal.current + dir * inc));
    void update("goals", goal.id, { current: next }).then(() => {
      if (next >= goal.target && goal.current < goal.target) toast.show({ message: `Ziel erreicht: ${goal.title} 🎉` });
    }, () => {});
  }

  return (
    <>
      <MobileHeader
        title="Ziele"
        subtitle="Fortschritt sichtbar machen"
        actions={
          <IconButton label="Neues Ziel" onClick={() => open({ kind: "goal" })} className="bg-primary text-white hover:bg-primary-hover hover:text-white">
            <Plus className="size-5" />
          </IconButton>
        }
      />

      <Card className="mb-4 flex items-center gap-4 p-4">
        <ProgressRing value={overall} label="Durchschnittlicher Fortschritt" size={72} />
        <dl className="grid flex-1 grid-cols-3 gap-2">
          <div><dt className="text-[11px] text-muted">Gesamt</dt><dd className="text-xl font-bold text-fg tabular-nums">{data.goals.length}</dd></div>
          <div><dt className="text-[11px] text-muted">Aktiv</dt><dd className="text-xl font-bold text-fg tabular-nums">{data.goals.filter((g) => !isDone(g)).length}</dd></div>
          <div><dt className="text-[11px] text-muted">Erreicht</dt><dd className="text-xl font-bold text-fg tabular-nums">{data.goals.filter(isDone).length}</dd></div>
        </dl>
      </Card>

      <Segmented
        label="Ziele filtern"
        value={filter}
        onChange={setFilter}
        options={[{ value: "active", label: "Aktiv" }, { value: "completed", label: "Erreicht" }, { value: "all", label: "Alle" }]}
      />

      {goals.length === 0 ? (
        <Card className="mt-4">
          <EmptyState icon={<Target className="size-5" />} title={filter === "completed" ? "Noch kein Ziel erreicht" : "Keine Ziele"} description="Ziele geben deinen Tagen eine Richtung." action={<Button size="sm" onClick={() => open({ kind: "goal" })}>Ziel erstellen</Button>} />
        </Card>
      ) : (
        <ul className="mt-4 space-y-3">
          {goals.map((g) => {
            const pct = percent(g.current, g.target);
            const left = daysBetween(today, g.deadline);
            const meta = goalMeta(g.category);
            return (
              <li key={g.id}>
                <Card className="p-4">
                  <button type="button" onClick={() => open({ kind: "goal", initial: g })} className="block w-full text-left active:opacity-60">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={meta.tone}>{meta.label}</Badge>
                      <span className={left < 0 && !isDone(g) ? "text-[13px] text-red-300" : "text-[13px] text-muted"}>
                        {isDone(g) ? "Erreicht" : left < 0 ? "Frist abgelaufen" : `bis ${formatDate(g.deadline, { day: "numeric", month: "short", year: "numeric" })}`}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[17px] font-semibold text-fg">{g.title}</h3>
                    <div className="mt-3 flex items-end justify-between">
                      <p className="text-[15px] text-muted tabular-nums">
                        <span className="text-xl font-bold text-fg">{formatNumber(g.current)}</span> / {formatNumber(g.target)} {g.unit}
                      </p>
                      {isDone(g) ? <Trophy className="size-5 text-amber-400" aria-label="Erreicht" /> : <span className="text-[15px] font-semibold text-accent tabular-nums">{pct} %</span>}
                    </div>
                    <ProgressBar value={pct} label={`Fortschritt ${g.title}`} className="mt-2" tone={isDone(g) ? "emerald" : "royal"} />
                  </button>
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="secondary" className="w-14" disabled={g.current <= 0} onClick={() => step(g, -1)} aria-label={`Fortschritt bei „${g.title}“ verringern`}>
                      <Minus className="size-4" />
                    </Button>
                    <Button size="sm" variant="secondary" className="flex-1" disabled={isDone(g)} onClick={() => step(g, 1)} aria-label={`Fortschritt bei „${g.title}“ erhöhen`}>
                      <Plus className="size-4" /> Fortschritt
                    </Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
