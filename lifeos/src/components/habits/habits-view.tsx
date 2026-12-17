"use client";

import { Flame, Plus, Repeat } from "lucide-react";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Button, IconButton } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { cn } from "@/lib/cn";
import { addDays, weekDays } from "@/lib/date";
import { formatDate } from "@/lib/format";
import { habitDoneOn, habitStreak, habitWeekStats, toggleHabitCompletion } from "@/lib/selectors";
import { useLifeOSData } from "@/store/lifeos-store";

const heat = (ratio: number) => (ratio === 0 ? "rgb(255 255 255 / 0.06)" : `rgb(75 139 245 / ${0.25 + ratio * 0.75})`);

export function HabitsView() {
  const { data, today, update } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const days = weekDays(today);
  const stats = habitWeekStats(data.habits, today);
  const best = data.habits.reduce((m, h) => Math.max(m, habitStreak(h, today)), 0);
  const last28 = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27));

  return (
    <>
      <MobileHeader
        title="Gewohnheiten"
        back={{ href: "/profile", label: "Profil" }}
        actions={
          <IconButton label="Neue Gewohnheit" onClick={() => open({ kind: "habit" })} className="bg-primary text-white hover:bg-primary-hover hover:text-white">
            <Plus className="size-5" />
          </IconButton>
        }
      />

      <Card className="mb-4 grid grid-cols-3 divide-x divide-line py-3 text-center">
        <div><p className="text-[11px] text-muted">Diese Woche</p><p className="text-xl font-bold text-fg tabular-nums">{stats.rate} %</p></div>
        <div><p className="text-[11px] text-muted">Heute</p><p className="text-xl font-bold text-fg tabular-nums">{stats.doneToday}/{data.habits.length}</p></div>
        <div><p className="text-[11px] text-muted">Beste Serie</p><p className="flex items-center justify-center gap-1 text-xl font-bold text-fg tabular-nums"><Flame className="size-4 text-amber-400" aria-hidden />{best}</p></div>
      </Card>

      {data.habits.length === 0 ? (
        <Card><EmptyState icon={<Repeat className="size-5" />} title="Noch keine Gewohnheiten" description="Starte mit einer kleinen Gewohnheit, die du jeden Tag schaffst." action={<Button size="sm" onClick={() => open({ kind: "habit" })}>Gewohnheit anlegen</Button>} /></Card>
      ) : (
        <ul className="space-y-3">
          {data.habits.map((h) => {
            const weekDone = days.filter((d) => habitDoneOn(h, d)).length;
            const streak = habitStreak(h, today);
            return (
              <li key={h.id}>
                <Card className="p-4 pb-2">
                  <button type="button" onClick={() => open({ kind: "habit", initial: h })} className="flex w-full items-start justify-between gap-3 text-left active:opacity-60">
                    <span className="min-w-0">
                      <span className="block truncate text-[15px] font-semibold text-fg">{h.name}</span>
                      <span className="block text-[13px] text-muted">
                        {h.targetPerWeek === 7 ? "Täglich" : `${h.targetPerWeek}× pro Woche`} · {weekDone}/{h.targetPerWeek} diese Woche
                      </span>
                    </span>
                    {streak > 0 && (
                      <span className="flex shrink-0 items-center gap-1 text-[13px] text-muted tabular-nums">
                        <Flame className="size-4 text-amber-400" aria-hidden />{streak} {streak === 1 ? "Tag" : "Tage"}
                      </span>
                    )}
                  </button>
                  <div className="mt-2 grid grid-cols-7">
                    {days.map((d) => {
                      const done = habitDoneOn(h, d);
                      const future = d > today;
                      return (
                        <button
                          key={d}
                          type="button"
                          disabled={future}
                          aria-pressed={done}
                          aria-label={`${h.name}, ${formatDate(d, { weekday: "long" })}: ${done ? "erledigt" : "offen"}`}
                          onClick={() => void update("habits", h.id, { completions: toggleHabitCompletion(h, d) }).catch(() => {})}
                          className="flex min-h-14 flex-col items-center justify-center gap-1 disabled:opacity-35"
                        >
                          <span className={cn("text-[11px]", d === today ? "font-semibold text-accent" : "text-subtle")}>{formatDate(d, { weekday: "narrow" })}</span>
                          <span
                            className={cn(
                              "flex size-7 items-center justify-center rounded-full border-2 transition-all",
                              done ? "border-accent bg-accent" : future ? "border-dashed border-line-strong" : "border-line-strong",
                              d === today && !done && "border-accent/60",
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {data.habits.length > 0 && (
        <Card className="mt-4 p-4">
          <h2 className="text-[15px] font-semibold text-fg">Letzte 4 Wochen</h2>
          <p className="text-[13px] text-muted">Anteil erledigter Gewohnheiten pro Tag</p>
          <div className="mt-3 grid grid-cols-7 gap-1.5">
            {last28.map((d) => {
              const done = data.habits.filter((h) => habitDoneOn(h, d)).length;
              return (
                <div
                  key={d}
                  title={`${formatDate(d, { weekday: "short", day: "numeric", month: "short" })}: ${done}/${data.habits.length}`}
                  className={cn("aspect-square rounded-md", d === today && "ring-2 ring-accent ring-offset-2 ring-offset-card")}
                  style={{ background: heat(done / data.habits.length) }}
                />
              );
            })}
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-[11px] text-muted">
            Weniger
            {[0, 0.25, 0.5, 0.75, 1].map((r) => <span key={r} className="size-3 rounded-sm" style={{ background: heat(r) }} />)}
            Mehr
          </div>
        </Card>
      )}
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
