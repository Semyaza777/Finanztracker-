import { daysBetween, monthKey } from "./date";
import { formatCurrency } from "./format";
import { monthTotals } from "./selectors";
import type { ISODate, LifeOSData } from "./types";

export type NotificationTone = "warning" | "info" | "success";

export interface AppNotification {
  id: string;
  tone: NotificationTone;
  title: string;
  body: string;
  href: string;
}

/** Derives in-app notifications from the current data. Nothing is sent as a push message. */
export function buildNotifications(data: LifeOSData, today: ISODate): AppNotification[] {
  const list: AppNotification[] = [];
  const overdue = data.tasks.filter((t) => !t.completed && t.dueDate < today);
  if (overdue.length) {
    list.push({
      id: "overdue",
      tone: "warning",
      title: overdue.length === 1 ? "1 überfällige Aufgabe" : `${overdue.length} überfällige Aufgaben`,
      body: overdue.slice(0, 2).map((t) => t.title).join(", "),
      href: "/planner",
    });
  }
  const { expenses } = monthTotals(data.transactions, monthKey(today));
  const budget = data.settings.monthlyBudget;
  if (budget > 0 && expenses >= budget * 0.8) {
    list.push({
      id: "budget",
      tone: "warning",
      title: expenses >= budget ? "Budget überschritten" : "Budget fast aufgebraucht",
      body: `${formatCurrency(expenses, data.settings.currency, true)} von ${formatCurrency(budget, data.settings.currency, true)} ausgegeben`,
      href: "/finance",
    });
  }
  for (const g of data.goals) {
    const left = daysBetween(today, g.deadline);
    if (g.current < g.target && left >= 0 && left <= 30) {
      list.push({ id: `goal-${g.id}`, tone: "info", title: `Ziel „${g.title}“`, body: left === 0 ? "Frist endet heute" : `Noch ${left} Tage bis zur Frist`, href: "/goals" });
    }
  }
  const openHabits = data.habits.filter((h) => !h.completions.includes(today)).length;
  if (data.habits.length && openHabits === 0) {
    list.push({ id: "habits", tone: "success", title: "Alle Gewohnheiten erledigt", body: "Großartig – heute hast du alles geschafft.", href: "/habits" });
  }
  return list;
}
