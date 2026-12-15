import { addDays, monthKey, shiftMonth, startOfWeek } from "./date";
import type { Habit, ISODate, LifeOSData, Transaction, Workout } from "./types";

/**
 * Builds realistic demo data relative to `today`, so the dashboard always
 * looks alive no matter when the app is opened.
 */
export function createDemoData(today: ISODate): LifeOSData {
  const d = (offset: number) => addDays(today, offset);
  const week = startOfWeek(today);
  const w = (offset: number) => addDays(week, offset);
  let n = 0;
  const id = (prefix: string) => `${prefix}-${++n}`;

  // --- Finance: six months of history, deterministic amounts ---
  const transactions: Transaction[] = [];
  const thisMonth = monthKey(today);
  const dayOfMonth = Number(today.slice(8, 10));
  for (let m = 5; m >= 0; m--) {
    const key = shiftMonth(thisMonth, -m);
    const isCurrent = m === 0;
    const day = (n: number) => `${key}-${String(isCurrent ? Math.min(n, dayOfMonth) : n).padStart(2, "0")}`;
    const wobble = (base: number, f: number) => Math.round((base + Math.sin(m * 1.7 + f) * base * 0.12) * 100) / 100;

    transactions.push(
      { id: id("tx"), type: "income", amount: 4850, category: "Salary", description: "Monthly salary", date: day(1) },
      { id: id("tx"), type: "expense", amount: 1350, category: "Housing", description: "Rent", date: day(1) },
      { id: id("tx"), type: "expense", amount: wobble(420, 1), category: "Groceries", description: "Weekly groceries", date: day(4) },
      { id: id("tx"), type: "expense", amount: wobble(160, 2), category: "Transport", description: "Transit pass & fuel", date: day(6) },
      { id: id("tx"), type: "expense", amount: wobble(210, 3), category: "Dining", description: "Restaurants & cafés", date: day(9) },
      { id: id("tx"), type: "expense", amount: 89.9, category: "Utilities", description: "Electricity & internet", date: day(12) },
      { id: id("tx"), type: "expense", amount: wobble(140, 4), category: "Shopping", description: "Clothing & household", date: day(15) },
      { id: id("tx"), type: "expense", amount: 45, category: "Health", description: "Gym membership", date: day(2) },
      { id: id("tx"), type: "expense", amount: 32.97, category: "Subscriptions", description: "Streaming & software", date: day(3) },
    );
    if (m % 2 === 0) {
      transactions.push({ id: id("tx"), type: "income", amount: wobble(650, 5), category: "Freelance", description: "Design project", date: day(14) });
    }
  }

  // --- Habits: completion history over the last 4 weeks ---
  const habitPattern = (every: number, skip: number): ISODate[] =>
    Array.from({ length: 28 }, (_, i) => i)
      .filter((i) => i > 0 && i % every !== skip)
      .map((i) => d(-i));
  const habits: Habit[] = [
    { id: id("habit"), name: "Morning meditation", targetPerWeek: 7, completions: [d(0), ...habitPattern(5, 0)] },
    { id: id("habit"), name: "Read 20 pages", targetPerWeek: 5, completions: habitPattern(3, 1) },
    { id: id("habit"), name: "Drink 2L water", targetPerWeek: 7, completions: [d(0), ...habitPattern(4, 2)] },
    { id: id("habit"), name: "No phone after 10pm", targetPerWeek: 5, completions: habitPattern(2, 0) },
    { id: id("habit"), name: "Journal", targetPerWeek: 4, completions: habitPattern(3, 0) },
  ];

  // --- Workouts: last three weeks ---
  const workouts: Workout[] = [
    { id: id("wo"), type: "Run", date: d(-1), durationMin: 42, calories: 460, notes: "Easy 7.5 km" },
    { id: id("wo"), type: "Strength", date: d(-2), durationMin: 55, calories: 380, notes: "Upper body" },
    { id: id("wo"), type: "Yoga", date: d(-4), durationMin: 30, calories: 120 },
    { id: id("wo"), type: "Cycling", date: d(-5), durationMin: 75, calories: 640, notes: "Hilly route" },
    { id: id("wo"), type: "Strength", date: d(-7), durationMin: 50, calories: 350, notes: "Lower body" },
    { id: id("wo"), type: "Run", date: d(-9), durationMin: 35, calories: 390, notes: "Intervals" },
    { id: id("wo"), type: "Swim", date: d(-11), durationMin: 40, calories: 410 },
    { id: id("wo"), type: "Walk", date: d(-13), durationMin: 60, calories: 240 },
    { id: id("wo"), type: "Strength", date: d(-15), durationMin: 50, calories: 340 },
    { id: id("wo"), type: "Run", date: d(-17), durationMin: 48, calories: 510, notes: "Long run" },
  ];

  return {
    settings: { name: "Alex", currency: "EUR", weeklyWorkoutTarget: 4, monthlyBudget: 3000 },
    tasks: [
      { id: id("task"), title: "Review quarterly budget", dueDate: d(0), priority: "high", completed: false, notes: "Compare against Q3 plan" },
      { id: id("task"), title: "Book dentist appointment", dueDate: d(0), priority: "medium", completed: false },
      { id: id("task"), title: "Prepare slides for Thursday sync", dueDate: d(0), priority: "high", completed: true },
      { id: id("task"), title: "Pick up dry cleaning", dueDate: d(0), priority: "low", completed: false },
      { id: id("task"), title: "Renew passport application", dueDate: d(-1), priority: "medium", completed: false },
      { id: id("task"), title: "Plan weekend hike route", dueDate: d(1), priority: "low", completed: false },
      { id: id("task"), title: "Send invoice to client", dueDate: d(2), priority: "high", completed: false },
      { id: id("task"), title: "Call mom", dueDate: d(3), priority: "medium", completed: false },
    ],
    events: [
      { id: id("ev"), title: "Team standup", date: w(0), startTime: "09:30", endTime: "09:45", category: "work" },
      { id: id("ev"), title: "Product review", date: w(1), startTime: "14:00", endTime: "15:00", category: "work" },
      { id: id("ev"), title: "Gym — strength", date: w(1), startTime: "18:30", endTime: "19:30", category: "health" },
      { id: id("ev"), title: "Lunch with Sara", date: w(2), startTime: "12:30", endTime: "13:30", category: "social" },
      { id: id("ev"), title: "Thursday sync", date: w(3), startTime: "10:00", endTime: "11:00", category: "work" },
      { id: id("ev"), title: "Yoga class", date: w(3), startTime: "19:00", endTime: "20:00", category: "health" },
      { id: id("ev"), title: "Financial planning", date: w(4), startTime: "16:00", endTime: "17:00", category: "personal" },
      { id: id("ev"), title: "Dinner with friends", date: w(5), startTime: "19:30", endTime: "22:00", category: "social" },
      { id: id("ev"), title: "Long run", date: w(6), startTime: "08:00", endTime: "09:30", category: "health" },
    ],
    transactions,
    goals: [
      { id: id("goal"), title: "Emergency fund", category: "finance", current: 7200, target: 10000, unit: "€", deadline: d(120) },
      { id: id("goal"), title: "Run a half marathon", category: "health", current: 14, target: 21, unit: "km", deadline: d(90) },
      { id: id("goal"), title: "Read 24 books this year", category: "learning", current: 19, target: 24, unit: "books", deadline: d(16) },
      { id: id("goal"), title: "Launch portfolio site", category: "career", current: 3, target: 5, unit: "milestones", deadline: d(45) },
    ],
    habits,
    workouts,
  };
}
