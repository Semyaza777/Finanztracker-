"use client";

import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { WORKOUT_TYPES } from "@/lib/options";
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
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Edit workout" : "Log workout"}>
      <WorkoutForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function WorkoutForm({ initial, onClose, defaultDate }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "workouts", initial, noun: "Workout", onDone: onClose });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        positive(errors, f, "durationMin", "Duration");
        positive(errors, f, "calories", "Calories", true);
        required(errors, f, "date", "Date");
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Activity" htmlFor="wo-type">
          <Select id="wo-type" name="type" defaultValue={initial?.type ?? "Run"}>
            {WORKOUT_TYPES.map((t) => <option key={t}>{t}</option>)}
          </Select>
        </Field>
        <Field label="Date" htmlFor="wo-date" error={errors.date}>
          <Input id="wo-date" name="date" type="date" defaultValue={initial?.date ?? defaultDate} />
        </Field>
        <Field label="Duration (min)" htmlFor="wo-dur" error={errors.durationMin}>
          <Input id="wo-dur" name="durationMin" type="number" min="1" defaultValue={initial?.durationMin ?? 45} aria-invalid={!!errors.durationMin} />
        </Field>
        <Field label="Calories" htmlFor="wo-cal" error={errors.calories}>
          <Input id="wo-cal" name="calories" type="number" min="0" defaultValue={initial?.calories ?? 300} />
        </Field>
      </div>
      <Field label="Notes (optional)" htmlFor="wo-notes">
        <Textarea id="wo-notes" name="notes" defaultValue={initial?.notes} placeholder="How did it feel?" />
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Save changes" : "Log workout"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
