"use client";

import { ListPlus, Receipt, Target } from "lucide-react";
import type { DialogState } from "@/components/forms/entity-dialogs";

const ACTIONS: { label: string; icon: typeof ListPlus; dialog: NonNullable<DialogState> }[] = [
  { label: "Aufgabe hinzufügen", icon: ListPlus, dialog: { kind: "task" } },
  { label: "Ausgabe erfassen", icon: Receipt, dialog: { kind: "transaction", type: "expense" } },
  { label: "Ziel erstellen", icon: Target, dialog: { kind: "goal" } },
];

export function QuickActions({ onOpen }: { onOpen: (d: DialogState) => void }) {
  return (
    <section aria-label="Schnellaktionen" className="grid grid-cols-3 gap-2.5">
      {ACTIONS.map(({ label, icon: Icon, dialog }) => (
        <button
          key={label}
          type="button"
          onClick={() => onOpen(dialog)}
          className="flex min-h-[88px] flex-col items-center justify-center gap-2 rounded-2xl border border-line bg-card px-2 py-3 text-center transition-transform active:scale-[0.97] active:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-primary/20 text-accent">
            <Icon className="size-5" aria-hidden />
          </span>
          <span className="text-[12px] leading-tight font-medium text-fg">{label}</span>
        </button>
      ))}
    </section>
  );
}
