/**
 * Local, rule-based assistant. It answers questions from the user's own data
 * without any network calls. The `reply` signature is the seam where a real
 * LLM backend (e.g. a Next.js route handler) can be plugged in later.
 */
import { monthKey } from "./date";
import { formatCurrency } from "./format";
import { habitStreak, habitWeekStats, monthTotals, spendingByCategory, tasksForToday, workoutWeek } from "./selectors";
import type { ISODate, LifeOSData, NewEntity } from "./types";

export interface AssistantReply {
  text: string;
  /** Optional side effect the UI should perform (e.g. create a task). */
  createTask?: NewEntity<"tasks">;
}

export const SUGGESTIONS = [
  "Give me a summary of my day",
  "How is my spending this month?",
  "How are my habits going?",
  "Add task Call the bank",
];

export function reply(input: string, data: LifeOSData, today: ISODate): AssistantReply {
  const q = input.trim().toLowerCase();
  const cur = data.settings.currency;

  const add = input.trim().match(/^(?:add|create|new)\s+task[:\s]+(.+)$/i);
  if (add) {
    return { text: `Done — I added “${add[1].trim()}” to today's tasks.`, createTask: { title: add[1].trim(), dueDate: today, priority: "medium", completed: false } };
  }

  const tasks = tasksForToday(data.tasks, today);
  const open = tasks.filter((t) => !t.completed);
  const month = monthTotals(data.transactions, monthKey(today));
  const habits = habitWeekStats(data.habits, today);
  const fitness = workoutWeek(data.workouts, today);

  if (/task|todo|to-do|do today/.test(q)) {
    if (!open.length) return { text: "You have no open tasks for today. Nice work!" };
    const top = open.slice(0, 5).map((t) => `• ${t.title} (${t.priority})${t.dueDate < today ? " — overdue" : ""}`).join("\n");
    return { text: `You have ${open.length} open task${open.length === 1 ? "" : "s"} today:\n${top}` };
  }
  if (/spend|money|budget|expense|income|finance|save/.test(q)) {
    const cats = spendingByCategory(data.transactions, monthKey(today)).slice(0, 3);
    const left = data.settings.monthlyBudget - month.expenses;
    return {
      text:
        `This month you earned ${formatCurrency(month.income, cur)} and spent ${formatCurrency(month.expenses, cur)}, leaving a net of ${formatCurrency(month.net, cur)}.\n` +
        (cats.length ? `Top categories: ${cats.map((c) => `${c.category} (${formatCurrency(c.amount, cur, true)})`).join(", ")}.\n` : "") +
        (left >= 0 ? `You have ${formatCurrency(left, cur)} left in your budget.` : `You are ${formatCurrency(-left, cur)} over budget.`),
    };
  }
  if (/habit|streak|routine/.test(q)) {
    if (!data.habits.length) return { text: "You aren't tracking any habits yet. Add one on the Habits page." };
    const best = [...data.habits].sort((a, b) => habitStreak(b, today) - habitStreak(a, today))[0];
    const missing = data.habits.filter((h) => !h.completions.includes(today)).map((h) => h.name);
    return {
      text:
        `Your weekly habit completion is ${habits.rate}%. Your best current streak is “${best.name}” at ${habitStreak(best, today)} days.` +
        (missing.length ? `\nStill open today: ${missing.join(", ")}.` : "\nAll habits are done for today!"),
    };
  }
  if (/workout|fitness|exercise|train|health|run/.test(q)) {
    const target = data.settings.weeklyWorkoutTarget;
    return {
      text: `This week: ${fitness.count} of ${target} workouts, ${fitness.minutes} active minutes, ${fitness.calories} kcal burned.` + (fitness.count >= target ? " You've hit your target 💪" : ` ${target - fitness.count} more to reach your target.`),
    };
  }
  if (/goal/.test(q)) {
    const active = data.goals.filter((g) => g.current < g.target);
    if (!active.length) return { text: "All your goals are complete — time to set a new one!" };
    const closest = [...active].sort((a, b) => b.current / b.target - a.current / a.target)[0];
    return { text: `You have ${active.length} active goals. Closest to done: “${closest.title}” at ${Math.round((closest.current / closest.target) * 100)}%.` };
  }
  if (/summary|overview|day|today|hello|hi\b|hey/.test(q)) {
    return {
      text:
        `Here's your snapshot for today:\n` +
        `• Tasks: ${tasks.length - open.length}/${tasks.length} done\n` +
        `• Habits: ${habits.doneToday}/${data.habits.length} done today\n` +
        `• Workouts this week: ${fitness.count}/${data.settings.weeklyWorkoutTarget}\n` +
        `• Net this month: ${formatCurrency(month.net, cur)}`,
    };
  }
  return {
    text: "I can help with your tasks, spending, habits, workouts and goals. Try “How is my spending this month?” or “Add task Buy groceries”.",
  };
}
