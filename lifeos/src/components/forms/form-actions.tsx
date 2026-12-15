"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface Props {
  onCancel: () => void;
  submitLabel: string;
  saving?: boolean;
  /** Shown only in edit mode. Asks for confirmation before deleting. */
  onDelete?: () => void;
}

export function FormActions({ onCancel, submitLabel, saving, onDelete }: Props) {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
      {onDelete &&
        (confirming ? (
          <div className="flex items-center gap-2 sm:mr-auto">
            <span className="text-xs text-slate-500">Delete permanently?</span>
            <Button size="sm" variant="danger" onClick={onDelete} disabled={saving}>Delete</Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
          </div>
        ) : (
          <Button variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700 sm:mr-auto" onClick={() => setConfirming(true)}>
            <Trash2 className="size-4" /> Delete
          </Button>
        ))}
      <div className="flex flex-col-reverse gap-2 sm:ml-auto sm:flex-row">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? "Saving…" : submitLabel}</Button>
      </div>
    </div>
  );
}
