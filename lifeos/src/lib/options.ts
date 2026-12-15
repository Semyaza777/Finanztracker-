import type { BadgeTone } from "@/components/ui/badge";
import type { EventCategory, GoalCategory, Priority, WorkoutType } from "./types";

export const PRIORITIES: { value: Priority; label: string; tone: BadgeTone }[] = [
  { value: "high", label: "High", tone: "red" },
  { value: "medium", label: "Medium", tone: "amber" },
  { value: "low", label: "Low", tone: "slate" },
];

export const EVENT_CATEGORIES: { value: EventCategory; label: string; dot: string }[] = [
  { value: "work", label: "Work", dot: "bg-royal-600" },
  { value: "personal", label: "Personal", dot: "bg-violet-500" },
  { value: "health", label: "Health", dot: "bg-emerald-500" },
  { value: "social", label: "Social", dot: "bg-amber-500" },
];

export const GOAL_CATEGORIES: { value: GoalCategory; label: string; tone: BadgeTone }[] = [
  { value: "finance", label: "Finance", tone: "royal" },
  { value: "health", label: "Health", tone: "emerald" },
  { value: "career", label: "Career", tone: "violet" },
  { value: "personal", label: "Personal", tone: "amber" },
  { value: "learning", label: "Learning", tone: "slate" },
];

export const INCOME_CATEGORIES = ["Salary", "Freelance", "Investments", "Gifts", "Other"];
export const EXPENSE_CATEGORIES = [
  "Housing", "Groceries", "Transport", "Dining", "Utilities", "Shopping", "Health", "Subscriptions", "Travel", "Entertainment", "Other",
];

export const WORKOUT_TYPES: WorkoutType[] = ["Run", "Strength", "Cycling", "Yoga", "Swim", "Walk"];

export const priorityMeta = (p: Priority) => PRIORITIES.find((x) => x.value === p)!;
export const eventMeta = (c: EventCategory) => EVENT_CATEGORIES.find((x) => x.value === c)!;
export const goalMeta = (c: GoalCategory) => GOAL_CATEGORIES.find((x) => x.value === c)!;
