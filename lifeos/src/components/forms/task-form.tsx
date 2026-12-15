"use client";

import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { PRIORITIES } from "@/lib/options";
import type { ISODate, Priority, Task } from "@/lib/types";
import { FormActions } from "./form-actions";
import { required, str } from "./form-utils";
import { useEntityForm } from "./use-entity-form";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Task;
  defaultDate: ISODate;
}

export function TaskFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Edit task" : "New task"}>
      <TaskForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function TaskForm({ initial, onClose, defaultDate }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "tasks", initial, noun: "Task", onDone: onClose });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "title", "Title");
        required(errors, f, "dueDate", "Due date");
        return {
          errors,
          value: {
            title: str(f, "title"),
            notes: str(f, "notes") || undefined,
            dueDate: str(f, "dueDate"),
            priority: str(f, "priority") as Priority,
            completed: initial?.completed ?? false,
          },
        };
      })}
      className="space-y-4"
    >
      <Field label="Title" htmlFor="task-title" error={errors.title}>
        <Input id="task-title" name="title" defaultValue={initial?.title} placeholder="What needs to be done?" aria-invalid={!!errors.title} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Due date" htmlFor="task-due" error={errors.dueDate}>
          <Input id="task-due" name="dueDate" type="date" defaultValue={initial?.dueDate ?? defaultDate} aria-invalid={!!errors.dueDate} />
        </Field>
        <Field label="Priority" htmlFor="task-priority">
          <Select id="task-priority" name="priority" defaultValue={initial?.priority ?? "medium"}>
            {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Notes (optional)" htmlFor="task-notes">
        <Textarea id="task-notes" name="notes" defaultValue={initial?.notes} placeholder="Add details…" />
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Save changes" : "Add task"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
