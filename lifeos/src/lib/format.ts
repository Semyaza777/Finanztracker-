import type { Currency, ISODate } from "./types";
import { parseISODate } from "./date";

const LOCALE = "en-US";

export function formatCurrency(value: number, currency: Currency, compact = false): string {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: compact ? 0 : 2,
    minimumFractionDigits: compact ? 0 : 2,
  }).format(value);
}

export function formatDate(s: ISODate, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat(LOCALE, opts).format(parseISODate(s));
}

export function formatMonth(key: string, style: "short" | "long" = "short") {
  return new Intl.DateTimeFormat(LOCALE, { month: style }).format(parseISODate(`${key}-01`));
}

export function percent(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((current / target) * 100)));
}

export function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
