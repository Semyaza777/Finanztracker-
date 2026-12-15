"use client";

import { ArrowDownRight, ArrowUpRight, Wallet } from "lucide-react";
import Link from "next/link";
import { IncomeExpenseChart } from "@/components/charts/income-expense-chart";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { cn } from "@/lib/cn";
import { formatCurrency, formatMonth, percent } from "@/lib/format";
import type { Currency } from "@/lib/types";

interface Props {
  month: string;
  income: number;
  expenses: number;
  budget: number;
  currency: Currency;
  series: { key: string; income: number; expenses: number }[];
}

export function FinanceOverview({ month, income, expenses, budget, currency, series }: Props) {
  const net = income - expenses;
  const used = percent(expenses, budget);
  return (
    <Card>
      <CardHeader
        title="Finances"
        description={`${formatMonth(month, "long")} overview`}
        icon={<Wallet className="size-4" />}
        action={<Link href="/finance" className="text-xs font-medium text-royal-600 hover:text-royal-700">Details →</Link>}
      />
      <CardBody>
        <div className="grid grid-cols-3 gap-3">
          <Metric label="Income" value={formatCurrency(income, currency, true)} icon={<ArrowUpRight className="size-3.5" />} tone="text-royal-600" />
          <Metric label="Expenses" value={formatCurrency(expenses, currency, true)} icon={<ArrowDownRight className="size-3.5" />} tone="text-amber-700" />
          <Metric label="Net" value={formatCurrency(net, currency, true)} tone={net >= 0 ? "text-emerald-700" : "text-red-600"} />
        </div>
        <div className="mt-4 rounded-xl bg-slate-50 p-3">
          <div className="mb-2 flex justify-between text-xs">
            <span className="text-slate-500">Monthly budget</span>
            <span className={cn("font-medium tabular-nums", used >= 100 ? "text-red-600" : "text-navy-900")}>
              {formatCurrency(expenses, currency, true)} / {formatCurrency(budget, currency, true)}
            </span>
          </div>
          <ProgressBar value={used} label="Budget used" tone={used >= 90 ? "navy" : "royal"} />
        </div>
        <div className="mt-5">
          <IncomeExpenseChart data={series} currency={currency} height={200} />
        </div>
      </CardBody>
    </Card>
  );
}

function Metric({ label, value, icon, tone }: { label: string; value: string; icon?: React.ReactNode; tone: string }) {
  return (
    <div>
      <p className="flex items-center gap-1 text-xs text-slate-500">
        <span className={tone}>{icon}</span>
        {label}
      </p>
      <p className={cn("mt-0.5 truncate text-lg font-semibold tabular-nums sm:text-xl", label === "Net" ? tone : "text-navy-900")}>{value}</p>
    </div>
  );
}
