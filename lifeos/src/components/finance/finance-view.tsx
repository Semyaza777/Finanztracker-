"use client";

import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, Minus, Plus, Receipt } from "lucide-react";
import { useState } from "react";
import { EXPENSE_COLOR, IncomeExpenseChart } from "@/components/charts/income-expense-chart";
import { EntityDialogs, useEntityDialogs } from "@/components/forms/entity-dialogs";
import { Button, IconButton } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { PageHeader } from "@/components/ui/page-header";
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
  const { currency, monthlyBudget } = data.settings;

  const totals = monthTotals(data.transactions, month);
  const categories = spendingByCategory(data.transactions, month);
  const list = data.transactions.filter((t) => monthKey(t.date) === month).sort((a, b) => b.date.localeCompare(a.date));
  const savingsRate = totals.income > 0 ? Math.round((totals.net / totals.income) * 100) : 0;
  const monthLabel = `${formatMonth(month, "long")} ${month.slice(0, 4)}`;

  return (
    <>
      <PageHeader
        title="Finance"
        description="Track income, spending and your monthly budget."
        actions={
          <>
            <Button variant="secondary" onClick={() => open({ kind: "transaction", type: "income" })}><Plus className="size-4" /> Income</Button>
            <Button onClick={() => open({ kind: "transaction", type: "expense" })}><Minus className="size-4" /> Expense</Button>
          </>
        }
      />

      <div className="mb-4 flex items-center gap-2">
        <IconButton label="Previous month" onClick={() => setMonth((m) => shiftMonth(m, -1))}><ChevronLeft className="size-4" /></IconButton>
        <p className="min-w-36 text-center text-sm font-semibold text-navy-900" aria-live="polite">{monthLabel}</p>
        <IconButton label="Next month" disabled={month >= current} className="disabled:opacity-30" onClick={() => setMonth((m) => shiftMonth(m, 1))}><ChevronRight className="size-4" /></IconButton>
        {month !== current && <Button size="sm" variant="ghost" onClick={() => setMonth(current)}>This month</Button>}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Tile label="Income" value={formatCurrency(totals.income, currency)} icon={<ArrowUpRight className="size-4 text-royal-600" />} />
        <Tile label="Expenses" value={formatCurrency(totals.expenses, currency)} icon={<ArrowDownRight className="size-4 text-amber-700" />} />
        <Tile label="Net" value={formatCurrency(totals.net, currency)} valueClass={totals.net >= 0 ? "text-emerald-700" : "text-red-600"} />
        <Tile label="Savings rate" value={`${savingsRate}%`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Income vs. expenses" description={`Six months up to ${formatMonth(current, "long")}`} />
          <CardBody><IncomeExpenseChart data={monthlySeries(data.transactions, today)} currency={currency} height={260} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Spending by category" description={`Budget: ${formatCurrency(monthlyBudget, currency, true)}`} />
          <CardBody>
            <div className="mb-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-slate-500">Budget used</span>
                <span className="font-medium tabular-nums text-navy-900">{percent(totals.expenses, monthlyBudget)}%</span>
              </div>
              <ProgressBar value={percent(totals.expenses, monthlyBudget)} label="Budget used" />
            </div>
            {categories.length === 0 ? (
              <EmptyState compact title="No expenses" description="Nothing spent this month yet." />
            ) : (
              <ul className="space-y-3">
                {categories.map((c) => (
                  <li key={c.category}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-navy-900">{c.category}</span>
                      <span className="tabular-nums text-slate-500">{formatCurrency(c.amount, currency)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full" style={{ width: `${(c.amount / categories[0].amount) * 100}%`, background: EXPENSE_COLOR }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader title="Transactions" description={`${list.length} in ${monthLabel}`} icon={<Receipt className="size-4" />} />
        <CardBody>
          {list.length === 0 ? (
            <EmptyState title="No transactions this month" description="Add income or an expense to get started." action={<Button size="sm" onClick={() => open({ kind: "transaction" })}>Add transaction</Button>} />
          ) : (
            <ul className="-mx-2 divide-y divide-slate-100">
              {list.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => open({ kind: "transaction", initial: t })} className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-slate-50">
                    <div className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", t.type === "income" ? "bg-royal-50 text-royal-600" : "bg-amber-50 text-amber-700")}>
                      {t.type === "income" ? <ArrowUpRight className="size-4" /> : <ArrowDownRight className="size-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-navy-900">{t.description}</p>
                      <p className="text-xs text-slate-500">{t.category} · {formatDate(t.date)}</p>
                    </div>
                    <span className={cn("text-sm font-semibold tabular-nums", t.type === "income" ? "text-royal-700" : "text-navy-900")}>
                      {t.type === "income" ? "+" : "−"}{formatCurrency(t.amount, currency)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
      <EntityDialogs dialog={dialog} close={close} />
    </>
  );
}

function Tile({ label, value, icon, valueClass }: { label: string; value: string; icon?: React.ReactNode; valueClass?: string }) {
  return (
    <Card className="p-5">
      <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-slate-500 uppercase">{icon}{label}</p>
      <p className={cn("mt-2 truncate text-xl font-semibold tabular-nums sm:text-2xl", valueClass ?? "text-navy-900")}>{value}</p>
    </Card>
  );
}
