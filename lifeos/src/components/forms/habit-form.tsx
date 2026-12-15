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
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Gewohnheit bearbeiten" : "Neue Gewohnheit"}>
      <HabitForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function HabitForm({ initial, onClose }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "habits", initial, noun: "Gewohnheit", onDone: onClose });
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
      <Field label="Gewohnheit" htmlFor="habit-name" error={errors.name}>
        <Input id="habit-name" name="name" defaultValue={initial?.name} placeholder="z. B. 10 Minuten dehnen" aria-invalid={!!errors.name} />
      </Field>
      <Field label="Häufigkeit" htmlFor="habit-target">
        <Select id="habit-target" name="targetPerWeek" defaultValue={initial?.targetPerWeek ?? 7}>
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n === 7 ? "Jeden Tag" : `${n}× pro Woche`}</option>)}
        </Select>
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Speichern" : "Gewohnheit anlegen"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
