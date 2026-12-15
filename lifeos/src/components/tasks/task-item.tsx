"use client";

import { Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/button";
import { CheckButton } from "@/components/ui/checkbox";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { priorityMeta } from "@/lib/options";
import type { ISODate, Task } from "@/lib/types";
import { useLifeOS } from "@/store/lifeos-store";

export function TaskItem({ task, today, onEdit, showDate }: { task: Task; today: ISODate; onEdit: (t: Task) => void; showDate?: boolean }) {
  const { update, remove } = useLifeOS();
  const toast = useToast();
  const overdue = !task.completed && task.dueDate < today;
  const p = priorityMeta(task.priority);

  return (
    <li className="group flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-slate-50">
      <CheckButton
        checked={task.completed}
        label={`Mark "${task.title}" as ${task.completed ? "not done" : "done"}`}
        onToggle={() => void update("tasks", task.id, { completed: !task.completed }).catch(() => {})}
      />
      <button type="button" onClick={() => onEdit(task)} className="min-w-0 flex-1 text-left">
        <p className={cn("truncate text-sm transition-colors", task.completed ? "text-slate-400 line-through" : "text-navy-900")}>{task.title}</p>
        {(overdue || showDate) && (
          <p className={cn("text-xs", overdue ? "text-red-600" : "text-slate-500")}>
            {overdue ? "Overdue · " : ""}
            {task.dueDate === today ? "Today" : formatDate(task.dueDate, { weekday: "short", month: "short", day: "numeric" })}
          </p>
        )}
      </button>
      {!task.completed && <Badge tone={p.tone}>{p.label}</Badge>}
      <div className="flex opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
        <IconButton label={`Edit "${task.title}"`} onClick={() => onEdit(task)}>
          <Pencil className="size-3.5" />
        </IconButton>
        <IconButton
          label={`Delete "${task.title}"`}
          className="hover:bg-red-50 hover:text-red-600"
          onClick={() => remove("tasks", task.id).then(() => toast.show({ message: "Task deleted" }), () => {})}
        >
          <Trash2 className="size-3.5" />
        </IconButton>
      </div>
    </li>
  );
}
