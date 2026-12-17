"use client";

import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { useNow } from "@/hooks/use-now";
import { monthKey } from "@/lib/date";
import { buildNotifications } from "@/lib/notifications";
import { importantDeadlines, monthTotals, monthlySeries, tasksForToday, upcomingEvents } from "@/lib/selectors";
import { useLifeOSData } from "@/store/lifeos-store";
import { DayOverview } from "./day-overview";
import { DayPlan } from "./day-plan";
import { DemoBanner } from "./demo-banner";
import { FinanceCard } from "./finance-card";
import { GoalsCard } from "./goals-card";
import { HabitsCard } from "./habits-card";
import { HomeHeader } from "./home-header";
import { QuickActions } from "./quick-actions";

export function DashboardView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const { time } = useNow();

  const month = monthKey(today);
  const totals = monthTotals(data.transactions, month);

  return (
    <>
      <HomeHeader name={data.settings.name} today={today} notifications={buildNotifications(data, today)} />
      {data.settings.demoMode && <DemoBanner />}

      <div className="space-y-4">
        <DayOverview tasks={tasksForToday(data.tasks, today)} today={today} onAdd={() => open({ kind: "task" })} onEdit={(t) => open({ kind: "task", initial: t })} />
        <QuickActions onOpen={open} />
        <DayPlan
          events={upcomingEvents(data.events, today, time)}
          deadlines={importantDeadlines(data.tasks, data.goals, today)}
          today={today}
          nowTime={time}
          onEditEvent={(e) => open({ kind: "event", initial: e })}
        />
        <FinanceCard month={month} income={totals.income} expenses={totals.expenses} currency={data.settings.currency} series={monthlySeries(data.transactions, today)} demo={data.settings.demoMode} />
        <HabitsCard habits={data.habits} today={today} onAdd={() => open({ kind: "habit" })} />
        <GoalsCard goals={data.goals} onAdd={() => open({ kind: "goal" })} onEdit={(g) => open({ kind: "goal", initial: g })} />
      </div>

      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
