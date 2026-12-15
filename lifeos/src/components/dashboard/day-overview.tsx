"use client";

import { Plus } from "lucide-react";
import { TaskItem } from "@/components/tasks/task-item";
import { Button } from "@/components/ui/button";
import { Card, CardLink } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressRing } from "@/components/ui/progress";
import { percent } from "@/lib/format";
import type { ISODate, Task } from "@/lib/types";

export function DayOverview({ tasks, today, onAdd, onEdit }: { tasks: Task[]; today: ISODate; onAdd: () => void; onEdit: (t: Task) => void }) {
  const done = tasks.filter((t) => t.completed).length;
  const open = tasks.filter((t) => !t.completed);
  const pct = percent(done, tasks.length);

  return (
    <Card className="p-4">
      <div className="flex items-center gap-4">
        <ProgressRing value={pct} size={76} stroke={7} label="Aufgaben heute erledigt">
          <span className="text-lg font-bold text-fg tabular-nums">{pct}%</span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold text-fg">Tagesübersicht</h2>
          <div className="mt-2 flex gap-5">
            <div>
              <p className="text-2xl font-bold text-fg tabular-nums">{done}</p>
              <p className="text-[13px] text-muted">erledigt</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-fg tabular-nums">{open.length}</p>
              <p className="text-[13px] text-muted">offen</p>
            </div>
          </div>
        </div>
      </div>

      {tasks.length === 0 ? (
        <EmptyState compact title="Heute stehen keine Aufgaben an" action={<Button size="sm" onClick={onAdd}><Plus className="size-4" /> Aufgabe hinzufügen</Button>} />
      ) : open.length === 0 ? (
        <p className="mt-4 rounded-xl bg-emerald-400/10 px-3.5 py-3 text-[13px] text-emerald-300">Alles erledigt – genieß deinen Tag!</p>
      ) : (
        <ul className="mt-3 divide-y divide-line border-t border-line">
          {open.slice(0, 4).map((t) => <TaskItem key={t.id} task={t} today={today} onEdit={onEdit} />)}
        </ul>
      )}
      {tasks.length > 0 && (
        <div className="-mb-2 flex justify-between border-t border-line pt-1">
          <span className="flex min-h-11 items-center text-[13px] text-muted">{open.length > 4 ? `+ ${open.length - 4} weitere` : ""}</span>
          <CardLink href="/planner">Alle Aufgaben</CardLink>
        </div>
      )}
    </Card>
  );
}
