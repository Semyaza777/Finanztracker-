import { addDays, monthKey, shiftMonth } from "./date";
import type { Habit, ISODate, LifeOSData, Transaction, Workout } from "./types";

/**
 * Builds realistic German demo data relative to `today`, so the app always
 * looks alive. All values are examples ("Demo-Daten") and marked as such in the UI.
 *
 * Current month: 1.450 € income, 820 € expenses.
 */
export function createDemoData(today: ISODate): LifeOSData {
  const d = (offset: number) => addDays(today, offset);
  let n = 0;
  const id = (prefix: string) => `${prefix}-${++n}`;

  // --- Finance: six months of history ---
  const transactions: Transaction[] = [];
  const thisMonth = monthKey(today);
  const dayOfMonth = Number(today.slice(8, 10));
  for (let m = 5; m >= 0; m--) {
    const key = shiftMonth(thisMonth, -m);
    const isCurrent = m === 0;
    const day = (n: number) => `${key}-${String(isCurrent ? Math.min(n, dayOfMonth) : n).padStart(2, "0")}`;
    // Past months vary slightly; the current month matches the documented demo values exactly.
    const v = (base: number, f: number) => (isCurrent ? base : Math.round(base + Math.sin(m * 1.7 + f) * base * 0.15));

    transactions.push(
      { id: id("tx"), type: "income", amount: 1450, category: "Gehalt", description: "Gehalt", date: day(1) },
      { id: id("tx"), type: "expense", amount: 450, category: "Miete", description: "Miete WG-Zimmer", date: day(1) },
      { id: id("tx"), type: "expense", amount: v(180, 1), category: "Lebensmittel", description: "Wocheneinkauf", date: day(4) },
      { id: id("tx"), type: "expense", amount: 49, category: "Mobilität", description: "Deutschlandticket", date: day(2) },
      { id: id("tx"), type: "expense", amount: 15, category: "Abos & Verträge", description: "Handyvertrag", date: day(3) },
      { id: id("tx"), type: "expense", amount: 13, category: "Abos & Verträge", description: "Streaming", date: day(5) },
      { id: id("tx"), type: "expense", amount: 25, category: "Gesundheit", description: "Fitnessstudio", date: day(2) },
      { id: id("tx"), type: "expense", amount: v(60, 2), category: "Freizeit", description: "Kino & Konzert", date: day(9) },
      { id: id("tx"), type: "expense", amount: v(28, 3), category: "Restaurant & Café", description: "Café mit Freunden", date: day(11) },
    );
  }

  // --- Habits: completion history over the last 4 weeks ---
  const history = (every: number, skip: number): ISODate[] =>
    Array.from({ length: 27 }, (_, i) => i + 1)
      .filter((i) => i % every !== skip)
      .map((i) => d(-i));
  const habits: Habit[] = [
    { id: id("habit"), name: "10 Min. meditieren", targetPerWeek: 7, completions: [d(0), ...history(5, 0)] },
    { id: id("habit"), name: "20 Seiten lesen", targetPerWeek: 5, completions: history(3, 1) },
    { id: id("habit"), name: "2 Liter Wasser trinken", targetPerWeek: 7, completions: [d(0), ...history(4, 2)] },
    { id: id("habit"), name: "Kein Handy nach 22 Uhr", targetPerWeek: 5, completions: history(2, 0) },
    { id: id("habit"), name: "Tagebuch schreiben", targetPerWeek: 4, completions: history(3, 0) },
  ];

  const workouts: Workout[] = [
    { id: id("wo"), type: "Run", date: d(-1), durationMin: 42, calories: 460, notes: "Lockere 7,5 km" },
    { id: id("wo"), type: "Strength", date: d(-2), durationMin: 55, calories: 380, notes: "Oberkörper" },
    { id: id("wo"), type: "Yoga", date: d(-4), durationMin: 30, calories: 120 },
    { id: id("wo"), type: "Cycling", date: d(-5), durationMin: 75, calories: 640, notes: "Hügelige Runde" },
    { id: id("wo"), type: "Strength", date: d(-7), durationMin: 50, calories: 350, notes: "Beine" },
    { id: id("wo"), type: "Run", date: d(-9), durationMin: 35, calories: 390, notes: "Intervalle" },
    { id: id("wo"), type: "Swim", date: d(-11), durationMin: 40, calories: 410 },
    { id: id("wo"), type: "Walk", date: d(-13), durationMin: 60, calories: 240 },
  ];

  return {
    settings: { name: "Alex", currency: "EUR", weeklyWorkoutTarget: 3, monthlyBudget: 1000, demoMode: true },
    tasks: [
      { id: id("task"), title: "Steuererklärung vorbereiten", dueDate: d(0), priority: "high", completed: false, notes: "Belege aus dem Ordner sammeln" },
      { id: id("task"), title: "Zahnarzttermin vereinbaren", dueDate: d(0), priority: "medium", completed: false },
      { id: id("task"), title: "Präsentation für Donnerstag", dueDate: d(0), priority: "high", completed: true },
      { id: id("task"), title: "Wäsche abholen", dueDate: d(0), priority: "low", completed: true },
      { id: id("task"), title: "Einkaufsliste schreiben", dueDate: d(0), priority: "low", completed: false },
      { id: id("task"), title: "Reisepass verlängern", dueDate: d(-1), priority: "medium", completed: false },
      { id: id("task"), title: "Rechnung an Kunden senden", dueDate: d(1), priority: "high", completed: false },
      { id: id("task"), title: "Wanderroute fürs Wochenende planen", dueDate: d(2), priority: "low", completed: false },
      { id: id("task"), title: "Mama anrufen", dueDate: d(3), priority: "medium", completed: false },
      { id: id("task"), title: "Kündigung Fitnessvertrag prüfen", dueDate: d(5), priority: "high", completed: false },
    ],
    events: [
      { id: id("ev"), title: "Team-Meeting", date: d(0), startTime: "09:30", endTime: "10:00", category: "work" },
      { id: id("ev"), title: "Mittagessen mit Sara", date: d(0), startTime: "12:30", endTime: "13:30", category: "social" },
      { id: id("ev"), title: "Fitnessstudio", date: d(0), startTime: "18:30", endTime: "19:30", category: "health" },
      { id: id("ev"), title: "Zahnarzt", date: d(1), startTime: "08:15", endTime: "09:00", category: "health" },
      { id: id("ev"), title: "Projekt-Review", date: d(1), startTime: "14:00", endTime: "15:00", category: "work" },
      { id: id("ev"), title: "Yoga-Kurs", date: d(2), startTime: "19:00", endTime: "20:00", category: "health" },
      { id: id("ev"), title: "Finanzplanung", date: d(3), startTime: "17:00", endTime: "18:00", category: "personal" },
      { id: id("ev"), title: "Abendessen mit Freunden", date: d(4), startTime: "19:30", endTime: "22:00", category: "social" },
      { id: id("ev"), title: "Wochenplanung", date: d(-1), startTime: "10:00", endTime: "10:30", category: "personal" },
    ],
    transactions,
    goals: [
      { id: id("goal"), title: "Sparziel: Notgroschen", category: "finance", current: 1250, target: 5000, unit: "€", deadline: d(240) },
      { id: id("goal"), title: "Halbmarathon laufen", category: "health", current: 14, target: 21, unit: "km", deadline: d(90) },
      { id: id("goal"), title: "12 Bücher lesen", category: "learning", current: 9, target: 12, unit: "Bücher", deadline: d(16) },
      { id: id("goal"), title: "Englisch-Zertifikat B2", category: "career", current: 3, target: 6, unit: "Module", deadline: d(60) },
    ],
    habits,
    workouts,
  };
}
