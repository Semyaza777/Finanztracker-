"use client";

import { CalendarClock, Flag, Target } from "lucide-react";
import { Card, CardHeader, CardLink } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import { daysBetween } from "@/lib/date";
import { relativeDay } from "@/lib/format";
import { eventMeta } from "@/lib/options";
import type { Deadline } from "@/lib/selectors";
import type { CalendarEvent, ISODate } from "@/lib/types";

interface Props {
  events: CalendarEvent[];
  deadlines: Deadline[];
  today: ISODate;
  nowTime: string;
  onEditEvent: (e: CalendarEvent) => void;
}

export function DayPlan({ events, deadlines, today, nowTime, onEditEvent }: Props) {
  return (
    <Card>
      <CardHeader title="Tagesplan" description="Termine heute und morgen" icon={<CalendarClock className="size-[18px]" />} action={<CardLink href="/planner">Planer</CardLink>} />
      <div className="px-4 pb-2">
        {events.length === 0 ? (
          <EmptyState compact title="Keine anstehenden Termine" />
        ) : (
          <ul className="divide-y divide-line">
            {events.slice(0, 5).map((e) => {
              const now = e.date === today && e.startTime <= nowTime;
              return (
                <li key={e.id}>
                  <button type="button" onClick={() => onEditEvent(e)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left active:opacity-60">
                    <div className="w-12 shrink-0 text-right">
                      <p className="text-[15px] font-semibold text-fg tabular-nums">{e.startTime}</p>
                      <p className="text-[11px] text-subtle tabular-nums">{e.endTime}</p>
                    </div>
                    <span className={cn("h-9 w-1 shrink-0 rounded-full", eventMeta(e.category).dot)} aria-hidden />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] text-fg">{e.title}</p>
                      <p className={cn("text-[13px]", now ? "font-medium text-accent" : "text-muted")}>
                        {now ? "Läuft gerade" : relativeDay(e.date, today, daysBetween(today, e.date))} · {eventMeta(e.category).label}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {deadlines.length > 0 && (
        <div className="border-t border-line px-4 pt-3 pb-3">
          <p className="mb-1 text-[13px] font-semibold text-muted">Wichtige Fristen</p>
          <ul>
            {deadlines.slice(0, 3).map((d) => {
              const diff = daysBetween(today, d.date);
              return (
                <li key={`${d.kind}-${d.id}`} className="flex min-h-11 items-center gap-3">
                  {d.kind === "task" ? <Flag className="size-4 shrink-0 text-red-300" aria-hidden /> : <Target className="size-4 shrink-0 text-accent" aria-hidden />}
                  <span className="min-w-0 flex-1 truncate text-[15px] text-fg">{d.title}</span>
                  <span className={cn("text-[13px] tabular-nums", diff < 0 ? "text-red-300" : "text-muted")}>
                    {diff < 0 ? "Überfällig" : relativeDay(d.date, today, diff)}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Card>
  );
}
