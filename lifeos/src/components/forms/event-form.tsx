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
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Edit event" : "New event"}>
      <EventForm key={props.initial?.id ?? "new"} {...props} />
    </Modal>
  );
}

function EventForm({ initial, onClose, defaultDate }: Props) {
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "events", initial, noun: "Event", onDone: onClose });
  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "title", "Title");
        required(errors, f, "date", "Date");
        required(errors, f, "startTime", "Start");
        required(errors, f, "endTime", "End");
        if (!errors.endTime && str(f, "endTime") <= str(f, "startTime")) errors.endTime = "End must be after start";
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
      <Field label="Title" htmlFor="ev-title" error={errors.title}>
        <Input id="ev-title" name="title" defaultValue={initial?.title} placeholder="Meeting, workout, dinner…" aria-invalid={!!errors.title} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Date" htmlFor="ev-date" error={errors.date}>
          <Input id="ev-date" name="date" type="date" defaultValue={initial?.date ?? defaultDate} />
        </Field>
        <Field label="Category" htmlFor="ev-cat">
          <Select id="ev-cat" name="category" defaultValue={initial?.category ?? "work"}>
            {EVENT_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </Select>
        </Field>
        <Field label="Start" htmlFor="ev-start" error={errors.startTime}>
          <Input id="ev-start" name="startTime" type="time" defaultValue={initial?.startTime ?? "09:00"} />
        </Field>
        <Field label="End" htmlFor="ev-end" error={errors.endTime}>
          <Input id="ev-end" name="endTime" type="time" defaultValue={initial?.endTime ?? "10:00"} aria-invalid={!!errors.endTime} />
        </Field>
      </div>
      <FormActions onCancel={onClose} submitLabel={initial ? "Save changes" : "Add event"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
