"use client";

import { CalendarPlus, ListChecks, Plus } from "lucide-react";
import { useState } from "react";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { MobileHeader } from "@/components/layout/mobile-header";
import { TaskItem } from "@/components/tasks/task-item";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { addDays, daysBetween } from "@/lib/date";
import { formatDate, relativeDay } from "@/lib/format";
import { eventMeta } from "@/lib/options";
import { sortTasks } from "@/lib/selectors";
import type { Task } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

type Filter = "open" | "today" | "upcoming" | "done";
const FILTER_LABELS: Record<Filter, string> = { open: "Offen", today: "Heute", upcoming: "Später", done: "Erledigt" };

export function PlannerView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const [filter, setFilter] = useState<Filter>("open");
  const [selected, setSelected] = useState(today);

  // A rolling 14-day strip starting yesterday, scrollable horizontally.
  const strip = Array.from({ length: 14 }, (_, i) => addDays(today, i - 1));
  const dayEvents = data.events.filter((e) => e.date === selected).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const predicates: Record<Filter, (t: Task) => boolean> = {
    open: (t) => !t.completed,
    today: (t) => t.dueDate === today,
    upcoming: (t) => !t.completed && t.dueDate > today,
    done: (t) => t.completed,
  };
  const tasks = sortTasks(data.tasks.filter(predicates[filter]));

  return (
    <>
      <MobileHeader
        title="Planer"
        subtitle="Termine und Aufgaben"
        actions={
          <IconButton label="Neue Aufgabe" onClick={() => open({ kind: "task" })} className="bg-primary text-white hover:bg-primary-hover hover:text-white">
            <Plus className="size-5" />
          </IconButton>
        }
      />

      <div className="-mx-4 mb-3 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" role="tablist" aria-label="Tag auswählen">
        {strip.map((d) => {
          const active = d === selected;
          const has = data.events.some((e) => e.date === d);
          return (
            <button
              key={d}
              role="tab"
              type="button"
              aria-selected={active}
              aria-label={formatDate(d, { weekday: "long", day: "numeric", month: "long" })}
              onClick={() => setSelected(d)}
              className={cn(
                "flex h-[72px] w-12 shrink-0 snap-start flex-col items-center justify-center rounded-2xl border transition-colors",
                active ? "border-primary bg-primary text-white" : "border-line bg-card text-fg active:bg-raised",
              )}
            >
              <span className={cn("text-[11px] font-medium uppercase", active ? "text-white/80" : d === today ? "text-accent" : "text-muted")}>{formatDate(d, { weekday: "short" }).replace(".", "")}</span>
              <span className="text-lg font-semibold tabular-nums">{formatDate(d, { day: "numeric" })}</span>
              <span className={cn("size-1 rounded-full", has ? (active ? "bg-white" : "bg-accent") : "bg-transparent")} aria-hidden />
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader
            title={relativeDay(selected, today, daysBetween(today, selected))}
            description={formatDate(selected, { weekday: "long", day: "numeric", month: "long" })}
            action={
              <IconButton label="Termin an diesem Tag hinzufügen" onClick={() => open({ kind: "event", date: selected })} className="text-accent">
                <CalendarPlus className="size-5" />
              </IconButton>
            }
          />
          <div className="px-4 pb-2">
            {dayEvents.length === 0 ? (
              <EmptyState compact title="Keine Termine" action={<Button size="sm" variant="secondary" onClick={() => open({ kind: "event", date: selected })}>Termin hinzufügen</Button>} />
            ) : (
              <ul className="divide-y divide-line">
                {dayEvents.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => open({ kind: "event", initial: e })} className="flex min-h-14 w-full items-center gap-3 py-2 text-left active:opacity-60">
                      <div className="w-12 shrink-0 text-right">
                        <p className="text-[15px] font-semibold text-fg tabular-nums">{e.startTime}</p>
                        <p className="text-[11px] text-subtle tabular-nums">{e.endTime}</p>
                      </div>
                      <span className={cn("h-9 w-1 shrink-0 rounded-full", eventMeta(e.category).dot)} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[15px] text-fg">{e.title}</p>
                        <p className="text-[13px] text-muted">{eventMeta(e.category).label}</p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Aufgaben" icon={<ListChecks className="size-[18px]" />} />
          <div className="px-4 pb-2">
            <Segmented
              label="Aufgaben filtern"
              value={filter}
              onChange={setFilter}
              options={(Object.keys(FILTER_LABELS) as Filter[]).map((f) => ({ value: f, label: FILTER_LABELS[f], count: data.tasks.filter(predicates[f]).length }))}
            />
            {tasks.length === 0 ? (
              <EmptyState compact title="Hier ist nichts" description="Keine Aufgaben für diesen Filter." action={<Button size="sm" onClick={() => open({ kind: "task" })}>Aufgabe hinzufügen</Button>} />
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {tasks.map((t) => <TaskItem key={t.id} task={t} today={today} showDate deletable onEdit={(task) => open({ kind: "task", initial: task })} />)}
              </ul>
            )}
          </div>
        </Card>
      </div>
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
