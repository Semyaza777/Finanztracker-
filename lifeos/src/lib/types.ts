/** Domain types for LifeOS. Mirrors the Supabase schema in /supabase/schema.sql. */

export type ID = string;
/** Calendar date in local time, formatted YYYY-MM-DD. */
export type ISODate = string;

export type Priority = "low" | "medium" | "high";

export interface Task {
  id: ID;
  title: string;
  notes?: string;
  dueDate: ISODate;
  priority: Priority;
  completed: boolean;
}

export type EventCategory = "work" | "personal" | "health" | "social";

export interface CalendarEvent {
  id: ID;
  title: string;
  date: ISODate;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  category: EventCategory;
}

export type TransactionType = "income" | "expense";

export interface Transaction {
  id: ID;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: ISODate;
}

export type GoalCategory = "finance" | "health" | "career" | "personal" | "learning";

export interface Goal {
  id: ID;
  title: string;
  category: GoalCategory;
  current: number;
  target: number;
  unit: string;
  deadline: ISODate;
}

export interface Habit {
  id: ID;
  name: string;
  /** Times per week the habit should be done. */
  targetPerWeek: number;
  /** Dates on which the habit was completed. */
  completions: ISODate[];
}

export type WorkoutType = "Run" | "Strength" | "Cycling" | "Yoga" | "Swim" | "Walk";

export interface Workout {
  id: ID;
  type: WorkoutType;
  date: ISODate;
  durationMin: number;
  calories: number;
  notes?: string;
}

export type Currency = "EUR" | "USD" | "GBP" | "CHF";

export interface Settings {
  name: string;
  currency: Currency;
  weeklyWorkoutTarget: number;
  monthlyBudget: number;
  /** True while the workspace still contains generated demo data. */
  demoMode: boolean;
}

/** Every collection the app manages, keyed by name. */
export interface EntityMap {
  tasks: Task;
  events: CalendarEvent;
  transactions: Transaction;
  goals: Goal;
  habits: Habit;
  workouts: Workout;
}

export type CollectionKey = keyof EntityMap;

export type Collections = { [K in CollectionKey]: EntityMap[K][] };

export interface LifeOSData extends Collections {
  settings: Settings;
}

export type NewEntity<K extends CollectionKey> = Omit<EntityMap[K], "id">;
