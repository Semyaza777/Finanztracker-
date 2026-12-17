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
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Aufgabe bearbeiten" : "Neue Aufgabe"}>
      <TaskForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function TaskForm({ initial, onClose, defaultDate }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "tasks", initial, noun: "Aufgabe", onDone: onClose });
  return (
    <form
      noValidate
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "title", "Titel");
        required(errors, f, "dueDate", "Fälligkeitsdatum");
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
      <Field label="Titel" htmlFor="task-title" error={errors.title}>
        <Input id="task-title" name="title" defaultValue={initial?.title} placeholder="Was steht an?" aria-invalid={!!errors.title} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fällig am" htmlFor="task-due" error={errors.dueDate}>
          <Input id="task-due" name="dueDate" type="date" defaultValue={initial?.dueDate ?? defaultDate} aria-invalid={!!errors.dueDate} />
        </Field>
        <Field label="Priorität" htmlFor="task-priority">
          <Select id="task-priority" name="priority" defaultValue={initial?.priority ?? "medium"}>
            {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </Select>
        </Field>
      </div>
      <Field label="Notizen (optional)" htmlFor="task-notes">
        <Textarea id="task-notes" name="notes" defaultValue={initial?.notes} placeholder="Details hinzufügen …" />
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Speichern" : "Aufgabe hinzufügen"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
