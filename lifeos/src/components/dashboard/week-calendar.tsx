"use client";

import { CalendarDays, Plus } from "lucide-react";
import Link from "next/link";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { weekDays } from "@/lib/date";
import { formatDate } from "@/lib/format";
import { eventMeta } from "@/lib/options";
import type { CalendarEvent, ISODate } from "@/lib/types";

interface Props {
  events: CalendarEvent[];
  today: ISODate;
  onAdd: (date: ISODate) => void;
  onEdit: (e: CalendarEvent) => void;
  showPlannerLink?: boolean;
}

export function WeekCalendar({ events, today, onAdd, onEdit, showPlannerLink = true }: Props) {
  const days = weekDays(today);
  const total = events.filter((e) => e.date >= days[0] && e.date <= days[6]).length;

  return (
    <Card>
      <CardHeader
        title="This week"
        description={`${formatDate(days[0])} – ${formatDate(days[6])} · ${total} ${total === 1 ? "event" : "events"}`}
        icon={<CalendarDays className="size-4" />}
        action={showPlannerLink && <Link href="/planner" className="text-xs font-medium text-royal-600 hover:text-royal-700">Open planner →</Link>}
      />
      <CardBody>
        <div className="-mx-1 flex snap-x gap-2 overflow-x-auto px-1 pb-1 md:grid md:grid-cols-7 md:overflow-visible">
          {days.map((day) => {
            const isToday = day === today;
            const list = events.filter((e) => e.date === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
            return (
              <div
                key={day}
                className={cn(
                  "group flex min-h-40 w-36 shrink-0 snap-start flex-col rounded-xl border p-2 md:w-auto",
                  isToday ? "border-royal-200 bg-royal-50/60" : "border-slate-100 bg-slate-50/50",
                )}
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <div>
                    <p className={cn("text-[11px] font-medium uppercase", isToday ? "text-royal-600" : "text-slate-400")}>{formatDate(day, { weekday: "short" })}</p>
                    <p className={cn("text-lg leading-tight font-semibold", isToday ? "text-royal-700" : "text-navy-900")}>{formatDate(day, { day: "numeric" })}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAdd(day)}
                    aria-label={`Add event on ${formatDate(day, { weekday: "long", month: "long", day: "numeric" })}`}
                    className="flex size-6 items-center justify-center rounded-md text-slate-400 transition-all hover:bg-white hover:text-royal-600 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <ul className="space-y-1">
                  {list.map((ev) => (
                    <li key={ev.id}>
                      <button
                        type="button"
                        onClick={() => onEdit(ev)}
                        className="w-full rounded-lg bg-white px-2 py-1.5 text-left shadow-card transition-shadow hover:shadow-elevated"
                      >
                        <p className="flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                          <span className={cn("size-1.5 rounded-full", eventMeta(ev.category).dot)} aria-hidden />
                          {ev.startTime}
                        </p>
                        <p className="truncate text-xs font-medium text-navy-900">{ev.title}</p>
                      </button>
                    </li>
                  ))}
                </ul>
                {list.length === 0 && <p className="mt-auto px-1 text-[11px] text-slate-400">Free</p>}
              </div>
            );
          })}
        </div>
      </CardBody>
    </Card>
  );
}
