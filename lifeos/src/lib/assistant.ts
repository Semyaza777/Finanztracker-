/**
 * Local, rule-based assistant. It answers German questions from the user's own
 * data without any network calls. `reply` is the seam where a real language
 * model (e.g. via a Next.js route handler) can be plugged in later.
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

export const SUGGESTIONS = ["Wie sieht mein Tag aus?", "Wie stehen meine Finanzen?", "Wie laufen meine Gewohnheiten?", "Aufgabe: Bank anrufen"];

export function reply(input: string, data: LifeOSData, today: ISODate): AssistantReply {
  const q = input.trim().toLowerCase();
  const cur = data.settings.currency;

  const add = input.trim().match(/^(?:aufgabe|neue aufgabe|task)\s*[:\s]\s*(.+)$/i);
  if (add) {
    const title = add[1].trim();
    return { text: `Erledigt – ich habe „${title}“ zu deinen heutigen Aufgaben hinzugefügt.`, createTask: { title, dueDate: today, priority: "medium", completed: false } };
  }

  const tasks = tasksForToday(data.tasks, today);
  const open = tasks.filter((t) => !t.completed);
  const month = monthTotals(data.transactions, monthKey(today));
  const habits = habitWeekStats(data.habits, today);
  const fitness = workoutWeek(data.workouts, today);

  if (/aufgabe|to-?do|erledigen/.test(q)) {
    if (!open.length) return { text: "Für heute ist alles erledigt. Stark!" };
    const top = open.slice(0, 5).map((t) => `• ${t.title}${t.dueDate < today ? " (überfällig)" : ""}`).join("\n");
    return { text: `Du hast heute noch ${open.length} offene Aufgabe${open.length === 1 ? "" : "n"}:\n${top}` };
  }
  if (/geld|finanz|budget|ausgab|einnahm|spar|konto/.test(q)) {
    const cats = spendingByCategory(data.transactions, monthKey(today)).slice(0, 3);
    const left = data.settings.monthlyBudget - month.expenses;
    return {
      text:
        `Diesen Monat: ${formatCurrency(month.income, cur)} Einnahmen, ${formatCurrency(month.expenses, cur)} Ausgaben – Bilanz ${formatCurrency(month.net, cur)}.\n` +
        (cats.length ? `Größte Posten: ${cats.map((c) => `${c.category} (${formatCurrency(c.amount, cur, true)})`).join(", ")}.\n` : "") +
        (left >= 0 ? `Vom Budget sind noch ${formatCurrency(left, cur)} übrig.` : `Du liegst ${formatCurrency(-left, cur)} über dem Budget.`),
    };
  }
  if (/gewohnheit|habit|serie|streak|routine/.test(q)) {
    if (!data.habits.length) return { text: "Du verfolgst noch keine Gewohnheiten. Lege im Profil unter „Gewohnheiten“ eine an." };
    const best = [...data.habits].sort((a, b) => habitStreak(b, today) - habitStreak(a, today))[0];
    const missing = data.habits.filter((h) => !h.completions.includes(today)).map((h) => h.name);
    return {
      text:
        `Diese Woche hast du ${habits.rate} % deiner Gewohnheiten geschafft. Längste Serie: „${best.name}“ mit ${habitStreak(best, today)} Tagen.` +
        (missing.length ? `\nHeute noch offen: ${missing.join(", ")}.` : "\nHeute ist alles erledigt!"),
    };
  }
  if (/sport|training|workout|fitness|laufen|gesund/.test(q)) {
    const target = data.settings.weeklyWorkoutTarget;
    return {
      text: `Diese Woche: ${fitness.count} von ${target} Trainings, ${fitness.minutes} aktive Minuten, ${fitness.calories} kcal.` + (fitness.count >= target ? " Wochenziel erreicht 💪" : ` Noch ${target - fitness.count} bis zum Wochenziel.`),
    };
  }
  if (/ziel/.test(q)) {
    const active = data.goals.filter((g) => g.current < g.target);
    if (!active.length) return { text: "Alle Ziele sind erreicht – Zeit für ein neues!" };
    const closest = [...active].sort((a, b) => b.current / b.target - a.current / a.target)[0];
    return { text: `Du hast ${active.length} aktive Ziele. Am weitesten bist du bei „${closest.title}“ mit ${Math.round((closest.current / closest.target) * 100)} %.` };
  }
  if (/tag|heute|überblick|zusammenfass|hallo|hi\b|hey|moin/.test(q)) {
    return {
      text:
        `Dein Tag im Überblick:\n` +
        `• Aufgaben: ${tasks.length - open.length} von ${tasks.length} erledigt\n` +
        `• Gewohnheiten: ${habits.doneToday} von ${data.habits.length} erledigt\n` +
        `• Training diese Woche: ${fitness.count}/${data.settings.weeklyWorkoutTarget}\n` +
        `• Bilanz diesen Monat: ${formatCurrency(month.net, cur)}`,
    };
  }
  return { text: "Ich helfe dir bei Aufgaben, Finanzen, Gewohnheiten, Training und Zielen. Frag z. B. „Wie stehen meine Finanzen?“ oder schreib „Aufgabe: Einkaufen gehen“." };
}
