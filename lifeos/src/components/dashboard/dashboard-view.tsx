"use client";

import { CheckSquare, Dumbbell, Repeat, Wallet } from "lucide-react";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { monthKey } from "@/lib/date";
import { formatCurrency } from "@/lib/format";
import { habitWeekStats, monthTotals, monthlySeries, tasksForToday, workoutWeek } from "@/lib/selectors";
import { useLifeOSData } from "@/store/lifeos-store";
import { DashboardHeader } from "./dashboard-header";
import { FinanceOverview } from "./finance-overview";
import { FitnessCard } from "./fitness-card";
import { GoalsCard } from "./goals-card";
import { HabitsCard } from "./habits-card";
import { QuickActions } from "./quick-actions";
import { StatTile } from "./stat-tile";
import { TodayTasks } from "./today-tasks";
import { WeekCalendar } from "./week-calendar";

export function DashboardView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();

  const month = monthKey(today);
  const todays = tasksForToday(data.tasks, today);
  const openToday = todays.filter((t) => !t.completed).length;
  const totals = monthTotals(data.transactions, month);
  const habits = habitWeekStats(data.habits, today);
  const fitness = workoutWeek(data.workouts, today);
  const { currency } = data.settings;

  return (
    <>
      <DashboardHeader name={data.settings.name} today={today} openTasks={openToday} />

      <section aria-label="Key figures" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatTile href="/planner" label="Tasks today" value={`${todays.length - openToday}/${todays.length}`} detail={openToday ? `${openToday} remaining` : "All done"} icon={<CheckSquare className="size-4" />} />
        <StatTile
          href="/finance"
          label="Net this month"
          value={formatCurrency(totals.net, currency, true)}
          detail={`${formatCurrency(totals.expenses, currency, true)} spent`}
          icon={<Wallet className="size-4" />}
        />
        <StatTile href="/habits" label="Habits" value={`${habits.rate}%`} detail={`${habits.doneToday}/${data.habits.length} done today`} icon={<Repeat className="size-4" />} />
        <StatTile
          href="/health"
          label="Workouts"
          value={`${fitness.count}/${data.settings.weeklyWorkoutTarget}`}
          detail={`${fitness.minutes} active min this week`}
          icon={<Dumbbell className="size-4" />}
        />
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <WeekCalendar events={data.events} today={today} onAdd={(date) => open({ kind: "event", date })} onEdit={(e) => open({ kind: "event", initial: e })} />
          <div className="grid gap-4 md:grid-cols-2">
            <TodayTasks tasks={todays} today={today} onAdd={() => open({ kind: "task" })} onEdit={(t) => open({ kind: "task", initial: t })} />
            <HabitsCard habits={data.habits} today={today} onAdd={() => open({ kind: "habit" })} />
          </div>
          <FinanceOverview
            month={month}
            income={totals.income}
            expenses={totals.expenses}
            budget={data.settings.monthlyBudget}
            currency={currency}
            series={monthlySeries(data.transactions, today)}
          />
        </div>
        <div className="min-w-0 space-y-4">
          <QuickActions onOpen={open} />
          <GoalsCard goals={data.goals} today={today} onAdd={() => open({ kind: "goal" })} onEdit={(g) => open({ kind: "goal", initial: g })} />
          <FitnessCard workouts={data.workouts} today={today} target={data.settings.weeklyWorkoutTarget} onLog={() => open({ kind: "workout" })} />
        </div>
      </div>

      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
