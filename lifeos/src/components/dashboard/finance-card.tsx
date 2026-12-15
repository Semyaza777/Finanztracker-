"use client";

import { Wallet } from "lucide-react";
import { IncomeExpenseChart } from "@/components/charts/income-expense-chart";
import { Card, CardBody, CardHeader, CardLink } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import { formatCurrency, formatMonth } from "@/lib/format";
import type { Currency } from "@/lib/types";

interface Props {
  month: string;
  income: number;
  expenses: number;
  currency: Currency;
  series: { key: string; income: number; expenses: number }[];
  demo: boolean;
}

export function FinanceCard({ month, income, expenses, currency, series, demo }: Props) {
  const balance = income - expenses;
  return (
    <Card>
      <CardHeader
        title="Finanzen"
        description={`${formatMonth(month, "long")}${demo ? " · Beispielwerte" : ""}`}
        icon={<Wallet className="size-[18px]" />}
        action={<CardLink href="/finance">Details</CardLink>}
      />
      <CardBody>
        <div className="rounded-xl bg-surface p-3.5">
          <p className="text-[13px] text-muted">Bilanz diesen Monat</p>
          <p className={cn("mt-0.5 text-[28px] leading-tight font-bold tabular-nums", balance >= 0 ? "text-fg" : "text-red-300")}>
            {balance > 0 ? "+" : ""}
            {formatCurrency(balance, currency, true)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3">
            <div>
              <p className="flex items-center gap-1.5 text-[13px] text-muted"><span className="size-2 rounded-sm bg-chart-income" aria-hidden />Einnahmen</p>
              <p className="mt-0.5 text-[17px] font-semibold text-fg tabular-nums">{formatCurrency(income, currency, true)}</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[13px] text-muted"><span className="size-2 rounded-sm bg-chart-expense" aria-hidden />Ausgaben</p>
              <p className="mt-0.5 text-[17px] font-semibold text-fg tabular-nums">{formatCurrency(expenses, currency, true)}</p>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <IncomeExpenseChart data={series} currency={currency} height={110} compact />
        </div>
      </CardBody>
    </Card>
  );
}
