"use client";

import { useCallback, useState } from "react";
import type { CalendarEvent, Goal, Habit, ISODate, Task, Transaction, TransactionType, Workout } from "@/lib/types";
import { useLifeOSData } from "@/store/lifeos-store";
import { EventFormModal } from "./event-form";
import { GoalFormModal } from "./goal-form";
import { HabitFormModal } from "./habit-form";
import { TaskFormModal } from "./task-form";
import { TransactionFormModal } from "./transaction-form";
import { WorkoutFormModal } from "./workout-form";

export type DialogState =
  | { kind: "task"; initial?: Task; date?: ISODate }
  | { kind: "event"; initial?: CalendarEvent; date?: ISODate }
  | { kind: "transaction"; initial?: Transaction; type?: TransactionType }
  | { kind: "goal"; initial?: Goal }
  | { kind: "habit"; initial?: Habit }
  | { kind: "workout"; initial?: Workout }
  | null;

/** One place to open any create/edit dialog from any page. */
export function useEntityDialogs() {
  const [dialog, setDialog] = useState<DialogState>(null);
  const close = useCallback(() => setDialog(null), []);
  return { dialog, open: setDialog, close };
}

export function EntityDialogs({ dialog, close }: { dialog: DialogState; close: () => void }) {
  const { today } = useLifeOSData();
  return (
    <>
      <TaskFormModal open={dialog?.kind === "task"} onClose={close} initial={dialog?.kind === "task" ? dialog.initial : undefined} defaultDate={(dialog?.kind === "task" && dialog.date) || today} />
      <EventFormModal open={dialog?.kind === "event"} onClose={close} initial={dialog?.kind === "event" ? dialog.initial : undefined} defaultDate={(dialog?.kind === "event" && dialog.date) || today} />
      <TransactionFormModal
        open={dialog?.kind === "transaction"}
        onClose={close}
        initial={dialog?.kind === "transaction" ? dialog.initial : undefined}
        defaultType={dialog?.kind === "transaction" ? dialog.type : undefined}
        defaultDate={today}
      />
      <GoalFormModal open={dialog?.kind === "goal"} onClose={close} initial={dialog?.kind === "goal" ? dialog.initial : undefined} today={today} />
      <HabitFormModal open={dialog?.kind === "habit"} onClose={close} initial={dialog?.kind === "habit" ? dialog.initial : undefined} />
      <WorkoutFormModal open={dialog?.kind === "workout"} onClose={close} initial={dialog?.kind === "workout" ? dialog.initial : undefined} defaultDate={today} />
    </>
  );
}
