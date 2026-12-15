"use client";

import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { addDays } from "@/lib/date";
import { GOAL_CATEGORIES } from "@/lib/options";
import type { Goal, GoalCategory, ISODate } from "@/lib/types";
import { FormActions } from "./form-actions";
import { decimal, num, positive, required, str } from "./form-utils";
import { useEntityForm } from "./use-entity-form";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Goal;
  today: ISODate;
}

export function GoalFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Ziel bearbeiten" : "Neues Ziel"}>
      <GoalForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function GoalForm({ initial, onClose, today }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "goals", initial, noun: "Ziel", onDone: onClose });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "title", "Ziel");
        positive(errors, f, "target", "Zielwert");
        positive(errors, f, "current", "Aktueller Stand", true);
        required(errors, f, "unit", "Einheit");
        required(errors, f, "deadline", "Frist");
        return {
          errors,
          value: {
            title: str(f, "title"),
            category: str(f, "category") as GoalCategory,
            current: num(f, "current"),
            target: num(f, "target"),
            unit: str(f, "unit"),
            deadline: str(f, "deadline"),
          },
        };
      })}
    >
      <Field label="Ziel" htmlFor="goal-title" error={errors.title}>
        <Input id="goal-title" name="title" defaultValue={initial?.title} placeholder="z. B. Für eine Reise sparen" aria-invalid={!!errors.title} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Kategorie" htmlFor="goal-cat">
          <Select id="goal-cat" name="category" defaultValue={initial?.category ?? "personal"}>
            {GOAL_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </Select>
        </Field>
        <Field label="Frist" htmlFor="goal-deadline" error={errors.deadline}>
          <Input id="goal-deadline" name="deadline" type="date" defaultValue={initial?.deadline ?? addDays(today, 90)} />
        </Field>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Field label="Aktuell" htmlFor="goal-current" error={errors.current}>
          <Input id="goal-current" name="current" type="text" inputMode="decimal" autoComplete="off" defaultValue={decimal(initial?.current ?? 0)} />
        </Field>
        <Field label="Zielwert" htmlFor="goal-target" error={errors.target}>
          <Input id="goal-target" name="target" type="text" inputMode="decimal" autoComplete="off" defaultValue={decimal(initial?.target)} aria-invalid={!!errors.target} />
        </Field>
        <Field label="Einheit" htmlFor="goal-unit" error={errors.unit}>
          <Input id="goal-unit" name="unit" defaultValue={initial?.unit} placeholder="€, km …" />
        </Field>
      </div>
      <FormActions onCancel={onClose} submitLabel={initial ? "Speichern" : "Ziel erstellen"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
