"use client";

import { CalendarPlus, Dumbbell, ListPlus, MinusCircle, PlusCircle, Target } from "lucide-react";
import type { DialogState } from "@/components/forms/entity-dialogs";
import { Card, CardBody, CardHeader } from "@/components/ui/card";

const ACTIONS: { label: string; icon: typeof ListPlus; dialog: NonNullable<DialogState> }[] = [
  { label: "Add task", icon: ListPlus, dialog: { kind: "task" } },
  { label: "Add expense", icon: MinusCircle, dialog: { kind: "transaction", type: "expense" } },
  { label: "Add income", icon: PlusCircle, dialog: { kind: "transaction", type: "income" } },
  { label: "New event", icon: CalendarPlus, dialog: { kind: "event" } },
  { label: "Log workout", icon: Dumbbell, dialog: { kind: "workout" } },
  { label: "New goal", icon: Target, dialog: { kind: "goal" } },
];

export function QuickActions({ onOpen }: { onOpen: (d: DialogState) => void }) {
  return (
    <Card>
      <CardHeader title="Quick actions" description="Capture anything in seconds" />
      <CardBody className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
        {ACTIONS.map(({ label, icon: Icon, dialog }) => (
          <button
            key={label}
            type="button"
            onClick={() => onOpen(dialog)}
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2.5 text-left text-sm font-medium text-navy-900 transition-all duration-150 hover:border-royal-200 hover:bg-royal-50 focus-visible:outline-2 focus-visible:outline-royal-600"
          >
            <Icon className="size-4 shrink-0 text-royal-600" />
            {label}
          </button>
        ))}
      </CardBody>
    </Card>
  );
}
