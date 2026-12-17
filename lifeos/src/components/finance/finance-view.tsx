"use client";

import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, Receipt } from "lucide-react";
import { useState } from "react";
import { EXPENSE_COLOR, IncomeExpenseChart } from "@/components/charts/income-expense-chart";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { MobileHeader } from "@/components/layout/mobile-header";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/cn";
import { monthKey, shiftMonth } from "@/lib/date";
import { formatCurrency, formatDate, formatMonth, percent } from "@/lib/format";
import { monthTotals, monthlySeries, spendingByCategory } from "@/lib/selectors";
import { useLifeOSData } from "@/store/lifeos-store";

export function FinanceView() {
  const { data, today } = useLifeOSData();
  const { dialog, open, close } = useEntityDialogs();
  const current = monthKey(today);
  const [month, setMonth] = useState(current);
  const { currency, monthlyBudget, demoMode } = data.settings;

  const totals = monthTotals(data.transactions, month);
  const categories = spendingByCategory(data.transactions, month);
  const list = data.transactions.filter((t) => monthKey(t.date) === month).sort((a, b) => b.date.localeCompare(a.date));
  const used = percent(totals.expenses, monthlyBudget);
  const monthLabel = `${formatMonth(month, "long")} ${month.slice(0, 4)}`;

  return (
    <>
      <MobileHeader title="Finanzen" subtitle={demoMode ? "Beispielwerte (Demo-Daten)" : "Einnahmen, Ausgaben und Budget"} />

      <div className="mb-4 grid grid-cols-2 gap-2.5">
        <Button variant="secondary" onClick={() => open({ kind: "transaction", type: "income" })}><Plus className="size-4" /> Einnahme</Button>
        <Button onClick={() => open({ kind: "transaction", type: "expense" })}><Minus className="size-4" /> Ausgabe</Button>
      </div>

      <div className="mb-3 flex items-center justify-between rounded-2xl border border-line bg-card px-1">
        <IconButton label="Vorheriger Monat" onClick={() => setMonth((m) => shiftMonth(m, -1))}><ChevronLeft className="size-5" /></IconButton>
        <button type="button" onClick={() => setMonth(current)} disabled={month === current} className="min-h-11 px-3 text-[15px] font-semibold text-fg disabled:cursor-default" aria-live="polite">
          {monthLabel}
          {month !== current && <span className="block text-[11px] font-medium text-accent">Zum aktuellen Monat</span>}
        </button>
        <IconButton label="Nächster Monat" disabled={month >= current} onClick={() => setMonth((m) => shiftMonth(m, 1))}><ChevronRight className="size-5" /></IconButton>
      </div>

      <div className="space-y-4">
        <Card className="p-4">
          <p className="text-[13px] text-muted">Bilanz</p>
          <p className={cn("text-[34px] leading-tight font-bold tabular-nums", totals.net >= 0 ? "text-fg" : "text-red-300")}>
            {totals.net > 0 ? "+" : ""}{formatCurrency(totals.net, currency)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3">
            <div>
              <p className="flex items-center gap-1 text-[13px] text-muted"><ArrowUpRight className="size-4 text-accent" aria-hidden />Einnahmen</p>
              <p className="text-[17px] font-semibold text-fg tabular-nums">{formatCurrency(totals.income, currency)}</p>
            </div>
            <div>
              <p className="flex items-center gap-1 text-[13px] text-muted"><ArrowDownRight className="size-4 text-amber-500" aria-hidden />Ausgaben</p>
              <p className="text-[17px] font-semibold text-fg tabular-nums">{formatCurrency(totals.expenses, currency)}</p>
            </div>
          </div>
          <div className="mt-4">
            <div className="mb-1.5 flex justify-between text-[13px]">
              <span className="text-muted">Budget {formatCurrency(monthlyBudget, currency, true)}</span>
              <span className={cn("font-semibold tabular-nums", used >= 100 ? "text-red-300" : "text-fg")}>{used} % genutzt</span>
            </div>
            <ProgressBar value={used} label="Budget genutzt" tone={used >= 90 ? "amber" : "royal"} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Verlauf" description="Letzte 6 Monate" />
          <CardBody><IncomeExpenseChart data={monthlySeries(data.transactions, today)} currency={currency} height={200} /></CardBody>
        </Card>

        <Card>
          <CardHeader title="Ausgaben nach Kategorie" description={monthLabel} />
          <CardBody>
            {categories.length === 0 ? (
              <EmptyState compact title="Keine Ausgaben in diesem Monat" />
            ) : (
              <ul className="space-y-3">
                {categories.map((c) => (
                  <li key={c.category}>
                    <div className="mb-1 flex justify-between text-[13px]">
                      <span className="text-fg">{c.category}</span>
                      <span className="text-muted tabular-nums">{formatCurrency(c.amount, currency)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                      <div className="h-full rounded-full" style={{ width: `${(c.amount / categories[0].amount) * 100}%`, background: EXPENSE_COLOR }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Buchungen" description={`${list.length} im ${formatMonth(month, "long")}`} icon={<Receipt className="size-[18px]" />} />
          <div className="px-4 pb-2">
            {list.length === 0 ? (
              <EmptyState compact title="Keine Buchungen" description="Erfasse eine Einnahme oder Ausgabe." />
            ) : (
              <ul className="divide-y divide-line">
                {list.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => open({ kind: "transaction", initial: t })} className="flex min-h-15 w-full items-center gap-3 py-2.5 text-left active:opacity-60">
                      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", t.type === "income" ? "bg-accent/15 text-accent" : "bg-amber-500/15 text-amber-400")}>
                        {t.type === "income" ? <ArrowUpRight className="size-[18px]" /> : <ArrowDownRight className="size-[18px]" />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-fg">{t.description}</span>
                        <span className="block text-[13px] text-muted">{t.category} · {formatDate(t.date)}</span>
                      </span>
                      <span className={cn("text-[15px] font-semibold tabular-nums", t.type === "income" ? "text-accent" : "text-fg")}>
                        {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount, currency)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}
