"use client";

import { useState } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/options";
import type { ISODate, Transaction, TransactionType } from "@/lib/types";
import { FormActions } from "./form-actions";
import { decimal, num, positive, required, str } from "./form-utils";
import { useEntityForm } from "./use-entity-form";

interface Props {
  open: boolean;
  onClose: () => void;
  initial?: Transaction;
  defaultDate: ISODate;
  defaultType?: TransactionType;
}

export function TransactionFormModal(props: Props) {
  return (
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Buchung bearbeiten" : props.defaultType === "income" ? "Einnahme erfassen" : "Ausgabe erfassen"}>
      <TransactionForm key={props.initial?.id ?? `new-${props.defaultType}`} {...props} />
    </Modal>
  );
}

function TransactionForm({ initial, onClose, defaultDate, defaultType = "expense" }: Props) {
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType);
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "transactions", initial, noun: "Buchung", onDone: onClose });
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "description", "Beschreibung");
        positive(errors, f, "amount", "Betrag");
        required(errors, f, "date", "Datum");
        return {
          errors,
          value: { type, description: str(f, "description"), amount: Math.round(num(f, "amount") * 100) / 100, category: str(f, "category"), date: str(f, "date") },
        };
      })}
    >
      <div role="radiogroup" aria-label="Art" className="grid grid-cols-2 gap-1 rounded-xl bg-card p-1">
        {(["expense", "income"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={type === t}
            onClick={() => setType(t)}
            className={cn(
              "min-h-10 rounded-lg text-[15px] font-semibold transition-all",
              type === t ? "bg-raised text-fg shadow-sm" : "text-muted",
            )}
          >
            {t === "expense" ? "Ausgabe" : "Einnahme"}
          </button>
        ))}
      </div>
      <Field label="Beschreibung" htmlFor="tx-desc" error={errors.description}>
        <Input id="tx-desc" name="description" defaultValue={initial?.description} placeholder={type === "income" ? "z. B. Gehalt" : "z. B. Wocheneinkauf"} aria-invalid={!!errors.description} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Betrag" htmlFor="tx-amount" error={errors.amount}>
          <Input id="tx-amount" name="amount" type="text" inputMode="decimal" autoComplete="off" defaultValue={decimal(initial?.amount)} placeholder="0,00" aria-invalid={!!errors.amount} />
        </Field>
        <Field label="Datum" htmlFor="tx-date" error={errors.date}>
          <Input id="tx-date" name="date" type="date" defaultValue={initial?.date ?? defaultDate} />
        </Field>
      </div>
      <Field label="Kategorie" htmlFor="tx-cat">
        <Select id="tx-cat" name="category" key={type} defaultValue={initial?.type === type ? initial.category : categories[0]}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Speichern" : type === "income" ? "Einnahme speichern" : "Ausgabe speichern"} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
