"use client";

import { Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/button";
import { CheckButton } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { daysBetween } from "@/lib/date";
import { relativeDay } from "@/lib/format";
import { priorityMeta } from "@/lib/options";
import type { ISODate, Task } from "@/lib/types";
import { useLifeOS } from "@/store/lifeos-store";

interface Props {
  task: Task;
  today: ISODate;
  onEdit: (t: Task) => void;
  showDate?: boolean;
  /** Shows a delete button next to the task (lists with room for it). */
  deletable?: boolean;
}

export function TaskItem({ task, today, onEdit, showDate, deletable }: Props) {
  const { update, remove } = useLifeOS();
  const toast = useToast();
  const overdue = !task.completed && task.dueDate < today;
  const p = priorityMeta(task.priority);

  return (
    <li className="flex min-h-14 items-center gap-3 py-1.5">
      <CheckButton
        checked={task.completed}
        label={`„${task.title}“ als ${task.completed ? "offen" : "erledigt"} markieren`}
        onToggle={() => void update("tasks", task.id, { completed: !task.completed }).catch(() => {})}
      />
      <button type="button" onClick={() => onEdit(task)} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center text-left active:opacity-60">
        <span className={cn("truncate text-[15px] transition-colors", task.completed ? "text-subtle line-through" : "text-fg")}>{task.title}</span>
        {(overdue || showDate) && (
          <span className={cn("text-[13px]", overdue ? "text-red-300" : "text-muted")}>
            {overdue ? "Überfällig · " : ""}
            {relativeDay(task.dueDate, today, daysBetween(today, task.dueDate))}
          </span>
        )}
      </button>
      {!task.completed && <Badge tone={p.tone}>{p.label}</Badge>}
      {deletable && (
        <IconButton
          label={`„${task.title}“ löschen`}
          className="-mr-2 text-subtle hover:text-red-300"
          onClick={() => remove("tasks", task.id).then(() => toast.show({ message: "Aufgabe gelöscht" }), () => {})}
        >
          <Trash2 className="size-[18px]" />
        </IconButton>
      )}
    </li>
  );
}
