"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { formatDate } from "@/lib/format";
import type { ISODate } from "@/lib/types";
import { ChartTooltipCard } from "./chart-tooltip";

interface Point {
  date: ISODate;
  value: number;
}

/** Single-series bar chart for a 7-day week. Today is highlighted. */
export function WeeklyBars({ data, today, unit, height = 120, color = "#2455a4" }: {
  data: Point[];
  today: ISODate;
  unit: string;
  height?: number;
  color?: string;
}) {
  const rows = data.map((d) => ({ ...d, label: formatDate(d.date, { weekday: "narrow" }) }));
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} barCategoryGap="30%">
          <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <Tooltip
            cursor={{ fill: "#f1f5f9" }}
            content={({ active, payload }) => {
              const p = payload?.[0]?.payload as (Point & { label: string }) | undefined;
              return active && p ? (
                <ChartTooltipCard title={formatDate(p.date, { weekday: "long", month: "short", day: "numeric" })} rows={[{ name: unit, value: String(p.value), color }]} />
              ) : null;
            }}
          />
          <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={28} minPointSize={2} animationDuration={600}>
            {rows.map((r) => (
              <Cell key={r.date} fill={r.date > today ? "#e2e8f0" : color} fillOpacity={r.date === today || r.date > today ? 1 : 0.55} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
