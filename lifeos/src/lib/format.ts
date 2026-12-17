import type { Currency, ISODate } from "./types";
import { parseISODate } from "./date";

export const LOCALE = "de-DE";

export function formatCurrency(value: number, currency: Currency, compact = false): string {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    maximumFractionDigits: compact ? 0 : 2,
    minimumFractionDigits: compact ? 0 : 2,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 }).format(value);
}

export function formatDate(s: ISODate, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) {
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
  if (hour < 5) return "Gute Nacht";
  if (hour < 11) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

/** "heute", "morgen", "gestern" or a short German date. */
export function relativeDay(date: ISODate, today: ISODate, diff: number): string {
  if (date === today) return "Heute";
  if (diff === 1) return "Morgen";
  if (diff === -1) return "Gestern";
  return formatDate(date, { weekday: "short", day: "numeric", month: "short" });
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}
