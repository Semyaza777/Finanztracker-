"use client";

import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { WORKOUT_LABELS, WORKOUT_TYPES } from "@/lib/options";
import type { ISODate, Workout, WorkoutType } from "@/lib/types";
import { FormActions } from "./form-actions";
import { num, positive, required, str } from "./form-utils";
import { useEntityForm } from "./use-entity-form";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Workout;
  defaultDate: ISODate;
}

export function WorkoutFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Training bearbeiten" : "Training eintragen"}>
      <WorkoutForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function WorkoutForm({ initial, onClose, defaultDate }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "workouts", initial, noun: "Training", onDone: onClose });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        positive(errors, f, "durationMin", "Dauer");
        positive(errors, f, "calories", "Kalorien", true);
        required(errors, f, "date", "Datum");
        return {
          errors,
          value: {
            type: str(f, "type") as WorkoutType,
            date: str(f, "date"),
            durationMin: Math.round(num(f, "durationMin")),
            calories: Math.round(num(f, "calories")),
            notes: str(f, "notes") || undefined,
          },
        };
      })}
    >
      <div className="grid grid-cols-2 gap-3">
        <Field label="Aktivität" htmlFor="wo-type">
          <Select id="wo-type" name="type" defaultValue={initial?.type ?? "Run"}>
            {WORKOUT_TYPES.map((t) => <option key={t} value={t}>{WORKOUT_LABELS[t]}</option>)}
          </Select>
        </Field>
        <Field label="Datum" htmlFor="wo-date" error={errors.date}>
          <Input id="wo-date" name="date" type="date" defaultValue={initial?.date ?? defaultDate} />
        </Field>
        <Field label="Dauer (Min.)" htmlFor="wo-dur" error={errors.durationMin}>
          <Input id="wo-dur" name="durationMin" type="number" inputMode="numeric" min="1" defaultValue={initial?.durationMin ?? 45} aria-invalid={!!errors.durationMin} />
        </Field>
        <Field label="Kalorien" htmlFor="wo-cal" error={errors.calories}>
          <Input id="wo-cal" name="calories" type="number" inputMode="numeric" min="0" defaultValue={initial?.calories ?? 300} />
        </Field>
      </div>
      <Field label="Notizen (optional)" htmlFor="wo-notes">
        <Textarea id="wo-notes" name="notes" defaultValue={initial?.notes} placeholder="Wie lief es?" />
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Speichern" : "Training speichern"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
