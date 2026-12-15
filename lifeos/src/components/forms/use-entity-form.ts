"use client";

import { useState, type FormEvent } from "react";
import { useToast } from "@/components/ui/toast";
import { useLifeOS } from "@/store/lifeos-store";
import type { CollectionKey, EntityMap, NewEntity } from "@/lib/types";

/**
 * Shared submit logic for create/edit forms: validation, saving state,
 * store call and toast feedback.
 */
export function useEntityForm<K extends CollectionKey>(opts: {
  collection: K;
  initial?: EntityMap[K];
  noun: string;
  onDone: () => void;
}) {
  const { create, update, remove } = useLifeOS();
  const toast = useToast();
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(build: (form: FormData) => { value?: NewEntity<K>; errors?: Record<string, string> }) {
    return async (e: FormEvent) => {
      e.preventDefault();
      const result = build(new FormData(e.currentTarget as HTMLFormElement));
      if (result.errors && Object.keys(result.errors).length) {
        setErrors(result.errors);
        return;
      }
      setErrors({});
      setSaving(true);
      try {
        if (opts.initial) {
          await update(opts.collection, opts.initial.id, result.value as Partial<EntityMap[K]>);
          toast.show({ message: `${opts.noun} gespeichert` });
        } else {
          await create(opts.collection, result.value!);
          toast.show({ message: `${opts.noun} hinzugefügt` });
        }
        opts.onDone();
      } catch {
        // The store already showed an error toast and rolled back.
      } finally {
        setSaving(false);
      }
    };
  }

  async function handleDelete() {
    if (!opts.initial) return;
    setSaving(true);
    try {
      await remove(opts.collection, opts.initial.id);
      toast.show({ message: `${opts.noun} gelöscht` });
      opts.onDone();
    } catch {
      // Error toast shown by the store.
    } finally {
      setSaving(false);
    }
  }

  return { handleSubmit, handleDelete: opts.initial ? handleDelete : undefined, saving, errors, isEdit: Boolean(opts.initial) };
}
