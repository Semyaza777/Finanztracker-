"use client";

import { CheckSquare, Plus } from "lucide-react";
import Link from "next/link";
import { TaskItem } from "@/components/tasks/task-item";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressBar } from "@/components/ui/progress";
import { percent } from "@/lib/format";
import type { ISODate, Task } from "@/lib/types";

export function TodayTasks({ tasks, today, onAdd, onEdit }: { tasks: Task[]; today: ISODate; onAdd: () => void; onEdit: (t: Task) => void }) {
  const done = tasks.filter((t) => t.completed).length;
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Today's tasks"
        description={tasks.length ? `${done} of ${tasks.length} completed` : "Nothing scheduled"}
        icon={<CheckSquare className="size-4" />}
        action={
          <Button size="sm" variant="secondary" onClick={onAdd}>
            <Plus className="size-3.5" /> Add
          </Button>
        }
      />
      <CardBody className="flex flex-1 flex-col">
        {tasks.length > 0 && <ProgressBar value={percent(done, tasks.length)} label="Tasks completed today" className="mb-3" />}
        {tasks.length === 0 ? (
          <EmptyState compact title="No tasks for today" description="Enjoy the free time or plan something new." action={<Button size="sm" onClick={onAdd}>Add a task</Button>} />
        ) : (
          <ul className="-mx-2 max-h-80 space-y-0.5 overflow-y-auto">
            {tasks.map((t) => <TaskItem key={t.id} task={t} today={today} onEdit={onEdit} />)}
          </ul>
        )}
        <Link href="/planner" className="mt-auto pt-3 text-xs font-medium text-royal-600 hover:text-royal-700">View all tasks →</Link>
      </CardBody>
    </Card>
  );
}
