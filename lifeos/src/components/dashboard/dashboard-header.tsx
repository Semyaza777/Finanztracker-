"use client";

import { useState } from "react";
import { formatDate, greeting } from "@/lib/format";
import type { ISODate } from "@/lib/types";

export function DashboardHeader({ name, today, openTasks }: { name: string; today: ISODate; openTasks: number }) {
  // Rendered only in the browser (behind DataGate), so reading the clock here is safe.
  const [hour] = useState(() => new Date().getHours());
  return (
    <div className="mb-8">
      <p className="text-sm font-medium text-royal-600">{formatDate(today, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-navy-900 sm:text-3xl">
        {greeting(hour)}{name ? `, ${name}` : ""}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {openTasks === 0 ? "You're all caught up for today." : `You have ${openTasks} open ${openTasks === 1 ? "task" : "tasks"} today. Here's your overview.`}
      </p>
    </div>
  );
}
