"use client";

import { CalendarPlus, Clock, ListChecks, Plus } from "lucide-react";
import { useState } from "react";
import { WeekCalendar } from "@/components/dashboard/week-calendar";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { TaskItem } from "@/components/tasks/task-item";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
import { Segmented } from "@/components/ui/segmented";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { eventMeta } from "@/lib/options";
import { sortTasks } from "@/lib/selectors";
import type { Task } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";

type Filter = "open" | "today" | "upcoming" | "done";

export function PlannerView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const [filter, setFilter] = useState<Filter>("open");

  const predicates: Record<Filter, (t: Task) => boolean> = {
    open: (t) => !t.completed,
    today: (t) => t.dueDate === today,
    upcoming: (t) => !t.completed && t.dueDate > today,
    done: (t) => t.completed,
  };
  const tasks = sortTasks(data.tasks.filter(predicates[filter]));
  const upcoming = data.events.filter((e) => e.date >= today).sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)).slice(0, 8);

  return (
    <>
      <PageHeader
        title="Planner"
        description="Your tasks and calendar in one place."
        actions={
          <>
            <Button variant="secondary" onClick={() => open({ kind: "event" })}><CalendarPlus className="size-4" /> Event</Button>
            <Button onClick={() => open({ kind: "task" })}><Plus className="size-4" /> Task</Button>
          </>
        }
      />
      <WeekCalendar showPlannerLink={false} events={data.events} today={today} onAdd={(date) => open({ kind: "event", date })} onEdit={(e) => open({ kind: "event", initial: e })} />
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Tasks" icon={<ListChecks className="size-4" />} />
          <CardBody>
            <Segmented
              label="Filter tasks"
              value={filter}
              onChange={setFilter}
              options={(["open", "today", "upcoming", "done"] as const).map((f) => ({
                value: f,
                label: { open: "Open", today: "Today", upcoming: "Upcoming", done: "Completed" }[f],
                count: data.tasks.filter(predicates[f]).length,
              }))}
            />
            {tasks.length === 0 ? (
              <EmptyState title="Nothing here" description="No tasks match this filter." action={<Button size="sm" onClick={() => open({ kind: "task" })}>Add a task</Button>} />
            ) : (
              <ul className="-mx-2 mt-3 space-y-0.5">
                {tasks.map((t) => <TaskItem key={t.id} task={t} today={today} showDate onEdit={(task) => open({ kind: "task", initial: task })} />)}
              </ul>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Upcoming events" icon={<Clock className="size-4" />} />
          <CardBody>
            {upcoming.length === 0 ? (
              <EmptyState compact title="No upcoming events" action={<Button size="sm" onClick={() => open({ kind: "event" })}>Add event</Button>} />
            ) : (
              <ul className="-mx-2 space-y-0.5">
                {upcoming.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => open({ kind: "event", initial: e })} className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left hover:bg-slate-50">
                      <span className={cn("h-9 w-1 rounded-full", eventMeta(e.category).dot)} aria-hidden />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-navy-900">{e.title}</p>
                        <p className="text-xs text-slate-500 tabular-nums">
                          {e.date === today ? "Today" : formatDate(e.date, { weekday: "short", month: "short", day: "numeric" })} · {e.startTime}–{e.endTime}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
