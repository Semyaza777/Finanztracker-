import type { BadgeTone } from "@/components/ui/badge";
import type { EventCategory, GoalCategory, Priority, WorkoutType } from "./types";

export const PRIORITIES: { value: Priority; label: string; tone: BadgeTone }[] = [
  { value: "high", label: "Hoch", tone: "red" },
  { value: "medium", label: "Mittel", tone: "amber" },
  { value: "low", label: "Niedrig", tone: "slate" },
];

export const EVENT_CATEGORIES: { value: EventCategory; label: string; dot: string }[] = [
  { value: "work", label: "Arbeit", dot: "bg-accent" },
  { value: "personal", label: "Privat", dot: "bg-violet-400" },
  { value: "health", label: "Gesundheit", dot: "bg-emerald-400" },
  { value: "social", label: "Soziales", dot: "bg-amber-400" },
];

export const GOAL_CATEGORIES: { value: GoalCategory; label: string; tone: BadgeTone }[] = [
  { value: "finance", label: "Finanzen", tone: "royal" },
  { value: "health", label: "Gesundheit", tone: "emerald" },
  { value: "career", label: "Karriere", tone: "violet" },
  { value: "personal", label: "Persönlich", tone: "amber" },
  { value: "learning", label: "Lernen", tone: "slate" },
];

export const INCOME_CATEGORIES = ["Gehalt", "Nebenjob", "Kapitalerträge", "Geschenke", "Sonstiges"];
export const EXPENSE_CATEGORIES = [
  "Miete", "Lebensmittel", "Mobilität", "Restaurant & Café", "Freizeit", "Shopping", "Gesundheit", "Abos & Verträge", "Reisen", "Sonstiges",
];

export const WORKOUT_TYPES: WorkoutType[] = ["Run", "Strength", "Cycling", "Yoga", "Swim", "Walk"];

export const WORKOUT_LABELS: Record<WorkoutType, string> = {
  Run: "Laufen",
  Strength: "Krafttraining",
  Cycling: "Radfahren",
  Yoga: "Yoga",
  Swim: "Schwimmen",
  Walk: "Spazieren",
};

export const priorityMeta = (p: Priority) => PRIORITIES.find((x) => x.value === p)!;
export const eventMeta = (c: EventCategory) => EVENT_CATEGORIES.find((x) => x.value === c)!;
export const goalMeta = (c: GoalCategory) => GOAL_CATEGORIES.find((x) => x.value === c)!;
