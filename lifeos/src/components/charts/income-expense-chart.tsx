"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency, formatMonth } from "@/lib/format";
import type { Currency } from "@/lib/types";
import { ChartLegend, ChartTooltipCard } from "./chart-tooltip";

export const INCOME_COLOR = "#2455a4";
export const EXPENSE_COLOR = "#d97706";

interface Point {
  key: string;
  income: number;
  expenses: number;
}

export function IncomeExpenseChart({ data, currency, height = 220 }: { data: Point[]; currency: Currency; height?: number }) {
  const rows = data.map((d) => ({ ...d, label: formatMonth(d.key) }));
  return (
    <div>
      <ChartLegend items={[{ name: "Income", color: INCOME_COLOR }, { name: "Expenses", color: EXPENSE_COLOR }]} />
      <div style={{ height }} className="mt-3 -ml-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} barGap={2} barCategoryGap="28%">
            <CartesianGrid vertical={false} stroke="#eef0f3" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#64748b", fontSize: 12 }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={52}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
              tickFormatter={(v: number) => (v >= 1000 ? `${Number((v / 1000).toFixed(1))}k` : String(v))}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <ChartTooltipCard
                    title={String(label)}
                    rows={[
                      { name: "Income", value: formatCurrency(Number(payload[0]?.payload.income), currency), color: INCOME_COLOR },
                      { name: "Expenses", value: formatCurrency(Number(payload[0]?.payload.expenses), currency), color: EXPENSE_COLOR },
                    ]}
                  />
                ) : null
              }
            />
            <Bar dataKey="income" name="Income" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={600} />
            <Bar dataKey="expenses" name="Expenses" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={22} animationDuration={600} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
