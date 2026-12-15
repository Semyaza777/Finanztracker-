/** Pure, reusable calculations over LifeOS data. Shared by dashboard and module pages. */
import { addDays, monthKey, shiftMonth, weekDays } from "./date";
import type { CalendarEvent, Goal, Habit, ISODate, Task, Transaction, Workout } from "./types";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (a, b) => Number(a.completed) - Number(b.completed) || a.dueDate.localeCompare(b.dueDate) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  );
}

/** Tasks due today plus anything overdue and still open. */
export function tasksForToday(tasks: Task[], today: ISODate): Task[] {
  return sortTasks(tasks.filter((t) => t.dueDate === today || (t.dueDate < today && !t.completed)));
}

export function monthTotals(transactions: Transaction[], key: string) {
  let income = 0;
  let expenses = 0;
  for (const t of transactions) {
    if (monthKey(t.date) !== key) continue;
    if (t.type === "income") income += t.amount;
    else expenses += t.amount;
  }
  return { income, expenses, net: income - expenses };
}

export function monthlySeries(transactions: Transaction[], today: ISODate, months = 6) {
  const current = monthKey(today);
  return Array.from({ length: months }, (_, i) => {
    const key = shiftMonth(current, i - months + 1);
    return { key, ...monthTotals(transactions, key) };
  });
}

export function spendingByCategory(transactions: Transaction[], key: string) {
  const map = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== "expense" || monthKey(t.date) !== key) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  return [...map.entries()].map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount);
}

export function habitDoneOn(habit: Habit, date: ISODate) {
  return habit.completions.includes(date);
}

/** Consecutive days completed, counting back from today (or yesterday if today is still open). */
export function habitStreak(habit: Habit, today: ISODate): number {
  const set = new Set(habit.completions);
  let day = set.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (set.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function habitWeekStats(habits: Habit[], today: ISODate) {
  const days = weekDays(today).filter((d) => d <= today);
  const daily = weekDays(today).map((date) => ({
    date,
    done: habits.filter((h) => habitDoneOn(h, date)).length,
    total: habits.length,
    future: date > today,
  }));
  const possible = habits.length * days.length;
  const done = daily.filter((d) => !d.future).reduce((s, d) => s + d.done, 0);
  const doneToday = habits.filter((h) => habitDoneOn(h, today)).length;
  return { daily, rate: possible ? Math.round((done / possible) * 100) : 0, doneToday };
}

export function workoutWeek(workouts: Workout[], today: ISODate) {
  const days = weekDays(today);
  const daily = days.map((date) => {
    const list = workouts.filter((w) => w.date === date);
    return { date, minutes: list.reduce((s, w) => s + w.durationMin, 0), future: date > today };
  });
  const inWeek = workouts.filter((w) => w.date >= days[0] && w.date <= days[6]);
  return {
    daily,
    count: inWeek.length,
    minutes: inWeek.reduce((s, w) => s + w.durationMin, 0),
    calories: inWeek.reduce((s, w) => s + w.calories, 0),
  };
}

export function toggleHabitCompletion(habit: Habit, date: ISODate): ISODate[] {
  return habitDoneOn(habit, date) ? habit.completions.filter((d) => d !== date) : [...habit.completions, date];
}

/** Upcoming events from `now` on, for today and the following days. */
export function upcomingEvents(events: CalendarEvent[], today: ISODate, nowTime: string, days = 2) {
  const last = addDays(today, days - 1);
  return events
    .filter((e) => (e.date === today ? e.endTime > nowTime : e.date > today && e.date <= last))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
}

export interface Deadline {
  id: string;
  kind: "task" | "goal";
  title: string;
  date: ISODate;
  href: string;
}

/** Important open tasks (high priority) in the next 7 days and goals due within 30 days. */
export function importantDeadlines(tasks: Task[], goals: Goal[], today: ISODate): Deadline[] {
  const week = addDays(today, 7);
  const month = addDays(today, 30);
  return [
    ...tasks
      .filter((t) => !t.completed && t.priority === "high" && t.dueDate <= week)
      .map((t) => ({ id: t.id, kind: "task" as const, title: t.title, date: t.dueDate, href: "/planner" })),
    ...goals
      .filter((g) => g.current < g.target && g.deadline >= today && g.deadline <= month)
      .map((g) => ({ id: g.id, kind: "goal" as const, title: g.title, date: g.deadline, href: "/goals" })),
  ].sort((a, b) => a.date.localeCompare(b.date));
}
