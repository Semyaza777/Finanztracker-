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
    <div className="mt-6 space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row-reverse">
        <Button type="submit" disabled={saving} className="w-full sm:flex-1">{saving ? "Wird gespeichert …" : submitLabel}</Button>
        <Button variant="secondary" onClick={onCancel} className="w-full sm:flex-1">Abbrechen</Button>
      </div>
      {onDelete &&
        (confirming ? (
          <div className="flex items-center gap-2 rounded-xl bg-red-500/10 p-2 pl-3.5">
            <span className="flex-1 text-[13px] text-red-200">Endgültig löschen?</span>
            <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Behalten</Button>
            <Button size="sm" variant="danger" onClick={onDelete} disabled={saving}>Löschen</Button>
          </div>
        ) : (
          <Button variant="ghost" className="w-full text-red-300 hover:bg-red-500/10 hover:text-red-200" onClick={() => setConfirming(true)}>
            <Trash2 className="size-4" /> Löschen
          </Button>
        ))}
    </div>
  );
}
