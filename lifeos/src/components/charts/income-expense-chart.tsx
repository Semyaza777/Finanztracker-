"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCurrency, formatMonth } from "@/lib/format";
import type { Currency } from "@/lib/types";
import { ChartLegend, ChartTooltipCard } from "./chart-tooltip";

/* Validated for the dark card surface (#16243A): lightness band, CVD separation, contrast. */
export const INCOME_COLOR = "#4b8bf5";
export const EXPENSE_COLOR = "#d97706";

interface Point {
  key: string;
  income: number;
  expenses: number;
}

interface Props {
  data: Point[];
  currency: Currency;
  height?: number;
  /** Compact variant for the dashboard: no y-axis. */
  compact?: boolean;
}

export function IncomeExpenseChart({ data, currency, height = 220, compact }: Props) {
  const rows = data.map((d) => ({ ...d, label: formatMonth(d.key) }));
  return (
    <div>
      <ChartLegend items={[{ name: "Einnahmen", color: INCOME_COLOR }, { name: "Ausgaben", color: EXPENSE_COLOR }]} />
      <div style={{ height }} className={compact ? "mt-2" : "mt-3 -ml-2"}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} barGap={2} barCategoryGap={compact ? "24%" : "28%"} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
            {!compact && <CartesianGrid vertical={false} stroke="#22344f" />}
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#9aa9bd", fontSize: 11 }} />
            {!compact && (
              <YAxis
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fill: "#6c7d95", fontSize: 11 }}
                tickFormatter={(v: number) => (v >= 1000 ? `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(v / 1000)} Tsd.` : String(v))}
              />
            )}
            <Tooltip
              cursor={{ fill: "rgb(255 255 255 / 0.04)" }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <ChartTooltipCard
                    title={String(label)}
                    rows={[
                      { name: "Einnahmen", value: formatCurrency(Number(payload[0]?.payload.income), currency), color: INCOME_COLOR },
                      { name: "Ausgaben", value: formatCurrency(Number(payload[0]?.payload.expenses), currency), color: EXPENSE_COLOR },
                    ]}
                  />
                ) : null
              }
            />
            <Bar dataKey="income" name="Einnahmen" fill={INCOME_COLOR} radius={[4, 4, 0, 0]} maxBarSize={compact ? 14 : 22} animationDuration={600} />
            <Bar dataKey="expenses" name="Ausgaben" fill={EXPENSE_COLOR} radius={[4, 4, 0, 0]} maxBarSize={compact ? 14 : 22} animationDuration={600} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
