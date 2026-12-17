/** Chart-ready series derived from logs. Pure functions, like metrics.ts. */
import type { Category, DateKey, DateRange, Logs, MetricContext } from '@/types';
import { eachDayKey, weekdayOf } from './dates';
import { dailyEfficiency, dayTarget, isScheduled, minutesOn, targetOn } from './metrics';

export type DailyRow = {
  date: DateKey;
  day: number;
  total: number;
  target: number;
  future: boolean;
  [categoryId: string]: number | string | boolean;
};

/** One row per day: minutes per category, total, and the summed scheduled target. */
export function dailySeries(
  categories: Category[],
  logs: Logs,
  range: DateRange,
  ctx: MetricContext,
): DailyRow[] {
  return eachDayKey(range.start, range.end).map((date) => {
    const row: DailyRow = {
      date,
      day: Number(date.slice(8, 10)),
      total: 0,
      target: dayTarget(categories, date, ctx),
      future: date > ctx.today,
    };
    for (const c of categories) {
      const m = date > ctx.today ? 0 : minutesOn(logs, date, c.id);
      row[c.id] = m;
      row.total += m;
    }
    return row;
  });
}

export type TrendRow = { day: number; date: DateKey; [categoryId: string]: number | string | null };

/** Cumulative month-to-date efficiency per category, one row per elapsed day. */
export function efficiencyTrend(
  categories: Category[],
  logs: Logs,
  range: DateRange,
  ctx: MetricContext,
): TrendRow[] {
  const end = range.end < ctx.today ? range.end : ctx.today;
  const acc = new Map<string, { capped: number; target: number }>();
  return eachDayKey(range.start, end).map((date) => {
    const row: TrendRow = { day: Number(date.slice(8, 10)), date };
    for (const c of categories) {
      const a = acc.get(c.id) ?? { capped: 0, target: 0 };
      if (isScheduled(c, date, ctx)) {
        const t = targetOn(c, date);
        a.capped += Math.min(minutesOn(logs, date, c.id), t);
        a.target += t;
      }
      acc.set(c.id, a);
      row[c.id] = a.target > 0 ? Math.round((a.capped / a.target) * 1000) / 10 : null;
    }
    return row;
  });
}

export type WeekdayRow = {
  weekday: number;
  avgMinutes: number | null;
  avgEfficiency: number | null;
  days: number;
};

/** Average minutes and average daily efficiency per weekday over elapsed tracked days. */
export function weekdayPattern(
  categories: Category[],
  logs: Logs,
  range: DateRange,
  ctx: MetricContext,
): WeekdayRow[] {
  const start = range.start < ctx.trackingStartDate ? ctx.trackingStartDate : range.start;
  const end = range.end < ctx.today ? range.end : ctx.today;
  const buckets = Array.from({ length: 7 }, () => ({ minutes: 0, days: 0, eff: 0, effDays: 0 }));
  const ids = new Set(categories.map((c) => c.id));
  for (const date of eachDayKey(start, end)) {
    const b = buckets[weekdayOf(date)];
    b.days += 1;
    for (const id of ids) b.minutes += minutesOn(logs, date, id);
    const eff = dailyEfficiency(categories, logs, date, ctx);
    if (eff != null) {
      b.eff += eff;
      b.effDays += 1;
    }
  }
  return buckets.map((b, weekday) => ({
    weekday,
    days: b.days,
    avgMinutes: b.days > 0 ? b.minutes / b.days : null,
    avgEfficiency: b.effDays > 0 ? b.eff / b.effDays : null,
  }));
}

export type DistributionSlice = { id: string; name: string; color: string; minutes: number };

export function distribution(
  categories: Category[],
  totals: Record<string, number>,
): DistributionSlice[] {
  return categories
    .map((c) => ({ id: c.id, name: c.name, color: c.color, minutes: totals[c.id] ?? 0 }))
    .filter((s) => s.minutes > 0);
}
