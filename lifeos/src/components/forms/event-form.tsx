"use client";

import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { EVENT_CATEGORIES } from "@/lib/options";
import type { CalendarEvent, EventCategory, ISODate } from "@/lib/types";
import { FormActions } from "./form-actions";
import { required, str } from "./form-utils";
import { useEntityForm } from "./use-entity-form";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: CalendarEvent;
  defaultDate: ISODate;
}

export function EventFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Termin bearbeiten" : "Neuer Termin"}>
      <EventForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function EventForm({ initial, onClose, defaultDate }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "events", initial, noun: "Termin", onDone: onClose });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "title", "Titel");
        required(errors, f, "date", "Datum");
        required(errors, f, "startTime", "Beginn");
        required(errors, f, "endTime", "Ende");
        if (!errors.endTime && str(f, "endTime") <= str(f, "startTime")) errors.endTime = "Ende muss nach dem Beginn liegen";
        return {
          errors,
          value: {
            title: str(f, "title"),
            date: str(f, "date"),
            startTime: str(f, "startTime"),
            endTime: str(f, "endTime"),
            category: str(f, "category") as EventCategory,
          },
        };
      })}
    >
      <Field label="Titel" htmlFor="ev-title" error={errors.title}>
        <Input id="ev-title" name="title" defaultValue={initial?.title} placeholder="Meeting, Training, Abendessen …" aria-invalid={!!errors.title} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Datum" htmlFor="ev-date" error={errors.date}>
          <Input id="ev-date" name="date" type="date" defaultValue={initial?.date ?? defaultDate} />
        </Field>
        <Field label="Kategorie" htmlFor="ev-cat">
          <Select id="ev-cat" name="category" defaultValue={initial?.category ?? "work"}>
            {EVENT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </Select>
        </Field>
        <Field label="Beginn" htmlFor="ev-start" error={errors.startTime}>
          <Input id="ev-start" name="startTime" type="time" defaultValue={initial?.startTime ?? "09:00"} />
        </Field>
        <Field label="Ende" htmlFor="ev-end" error={errors.endTime}>
          <Input id="ev-end" name="endTime" type="time" defaultValue={initial?.endTime ?? "10:00"} aria-invalid={!!errors.endTime} />
        </Field>
      </div>
      <FormActions onCancel={onClose} submitLabel={initial ? "Speichern" : "Termin hinzufügen"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
