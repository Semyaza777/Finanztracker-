"use client";

import { useState } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from "@/lib/options";
import type { ISODate, Transaction, TransactionType } from "@/lib/types";
import { FormActions } from "./form-actions";
import { num, positive, required, str } from "./form-utils";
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
    <Modal open={props.open} onClose={props.onClose} title={props.initial ? "Edit transaction" : "New transaction"}>
      <TransactionForm key={props.initial?.id ?? `new-${props.defaultType}`} {...props} />
    </Modal>
  );
}

function TransactionForm({ initial, onClose, defaultDate, defaultType = "expense" }: Props) {
  const [type, setType] = useState<TransactionType>(initial?.type ?? defaultType);
  const { handleSubmit, handleDelete, saving, errors } = useEntityForm({ collection: "transactions", initial, noun: "Transaction", onDone: onClose });
  const categories = type === "income" ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit((f) => {
        const errors: Record<string, string> = {};
        required(errors, f, "description", "Description");
        positive(errors, f, "amount", "Amount");
        required(errors, f, "date", "Date");
        return {
          errors,
          value: { type, description: str(f, "description"), amount: Math.round(num(f, "amount") * 100) / 100, category: str(f, "category"), date: str(f, "date") },
        };
      })}
    >
      <div role="radiogroup" aria-label="Type" className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
        {(["expense", "income"] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={type === t}
            onClick={() => setType(t)}
            className={cn(
              "rounded-lg py-2 text-sm font-medium capitalize transition-all",
              type === t ? "bg-white text-navy-900 shadow-sm" : "text-slate-500 hover:text-navy-900",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <Field label="Description" htmlFor="tx-desc" error={errors.description}>
        <Input id="tx-desc" name="description" defaultValue={initial?.description} placeholder={type === "income" ? "e.g. Salary" : "e.g. Groceries"} aria-invalid={!!errors.description} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Amount" htmlFor="tx-amount" error={errors.amount}>
          <Input id="tx-amount" name="amount" type="number" inputMode="decimal" step="0.01" min="0" defaultValue={initial?.amount} placeholder="0.00" aria-invalid={!!errors.amount} />
        </Field>
        <Field label="Date" htmlFor="tx-date" error={errors.date}>
          <Input id="tx-date" name="date" type="date" defaultValue={initial?.date ?? defaultDate} />
        </Field>
      </div>
      <Field label="Category" htmlFor="tx-cat">
        <Select id="tx-cat" name="category" key={type} defaultValue={initial?.type === type ? initial.category : categories[0]}>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </Select>
      </Field>
      <FormActions onCancel={onClose} submitLabel={initial ? "Save changes" : `Add ${type}`} saving={saving} onDelete={handleDelete} />
    </form>
  );
}
