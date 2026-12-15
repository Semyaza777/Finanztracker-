"use client";

import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import type { Habit } from "@/lib/types";
import { FormActions } from "./form-actions";
import { num, required, str } from "./form-utils";
import { useEntityForm } from "./use-entity-form";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Habit;
}

export function HabitFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Edit habit" : "New habit"}>
      <HabitForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function HabitForm({ initial, onClose }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "habits", initial, noun: "Habit", onDone: onClose });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "name", "Name");
        return { errors, value: { name: str(f, "name"), targetPerWeek: num(f, "targetPerWeek"), completions: initial?.completions ?? [] } };
      })}
    >
      <Field label="Habit" htmlFor="habit-name" error={errors.name}>
        <Input id="habit-name" name="name" defaultValue={initial?.name} placeholder="e.g. Stretch for 10 minutes" aria-invalid={!!errors.name} />
      </Field>
      <Field label="Target" htmlFor="habit-target">
        <Select id="habit-target" name="targetPerWeek" defaultValue={initial?.targetPerWeek ?? 7}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n === 7 ? "Every day" : `${n}× per week`}</option>)}
        </Select>
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Save changes" : "Add habit"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
