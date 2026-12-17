/**
 * Cadence efficiency math. Every function here is pure: `today` is passed in via the
 * MetricContext so results are deterministic and testable. See README "How efficiency
 * is calculated" for the plain-English version of each formula.
 */
import type { Category, DateKey, DateRange, Logs, MetricContext } from '@/types';
import { eachDayKey, weekdayOf } from './dates';

export type BestDay = { date: DateKey; minutes: number };

export type CategoryStats = {
  categoryId: string;
  /** |S_c|: scheduled days in the range up to today */
  scheduledDays: number;
  /** All minutes logged in the range (up to today), scheduled or not */
  totalMinutes: number;
  /** Σ actual on scheduled days */
  scheduledMinutes: number;
  /** Σ min(actual, target) on scheduled days */
  cappedMinutes: number;
  /** Σ target over scheduled days (respects target history) */
  targetMinutes: number;
  efficiency: number | null;
  volume: number | null;
  consistency: number | null;
  showedUp: number | null;
  avgPerDay: number | null;
  avgPerActiveDay: number | null;
  activeDays: number;
  hitDays: number;
  currentStreak: number;
  bestStreak: number;
  bestDay: BestDay | null;
};

export type PeriodSummary = {
  range: DateRange;
  perCategory: CategoryStats[];
  /** Target-weighted average efficiency across categories */
  efficiency: number | null;
  /** Plain average of category consistency */
  consistency: number | null;
  score: number | null;
  grade: Grade | null;
  totalMinutes: number;
  targetMinutes: number;
};

export type Grade = 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

const pct = (num: number, den: number): number | null => (den > 0 ? (num / den) * 100 : null);
const ratio = (num: number, den: number): number | null => (den > 0 ? num / den : null);

/** The target in effect for a category on a given date, honouring target history. */
export function targetOn(category: Category, date: DateKey): number {
  const history = category.targetHistory;
  if (!history || history.length === 0) return category.dailyTargetMinutes;
  let minutes = history[0].minutes;
  for (const change of history) {
    if (change.from <= date) minutes = change.minutes;
    else break;
  }
  return minutes;
}

export function minutesOn(logs: Logs, date: DateKey, categoryId: string): number {
  const value = logs[date]?.entries[categoryId];
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

/**
 * A scheduled day is ≤ today, ≥ tracking start, ≥ category creation, before archival,
 * on an active weekday, with a target above zero.
 */
export function isScheduled(category: Category, date: DateKey, ctx: MetricContext): boolean {
  if (date > ctx.today) return false;
  if (date < ctx.trackingStartDate) return false;
  if (date < category.createdAt) return false;
  if (category.archivedAt && date >= category.archivedAt) return false;
  if (!category.activeWeekdays.includes(weekdayOf(date))) return false;
  return targetOn(category, date) > 0;
}

export function categoryStats(
  category: Category,
  logs: Logs,
  range: DateRange,
  ctx: MetricContext,
): CategoryStats {
  const end = range.end < ctx.today ? range.end : ctx.today;
  const days = eachDayKey(range.start, end);

  let scheduledDays = 0;
  let totalMinutes = 0;
  let scheduledMinutes = 0;
  let cappedMinutes = 0;
  let targetMinutes = 0;
  let activeDays = 0;
  let hitDays = 0;
  let showedUpDays = 0;
  let run = 0;
  let bestStreak = 0;
  let bestDay: BestDay | null = null;

  for (const date of days) {
    const actual = minutesOn(logs, date, category.id);
    totalMinutes += actual;
    if (actual > 0) {
      activeDays += 1;
      if (!bestDay || actual > bestDay.minutes) bestDay = { date, minutes: actual };
    }
    if (!isScheduled(category, date, ctx)) continue;

    const target = targetOn(category, date);
    scheduledDays += 1;
    scheduledMinutes += actual;
    cappedMinutes += Math.min(actual, target);
    targetMinutes += target;
    if (actual > 0) showedUpDays += 1;

    if (actual >= target) {
      hitDays += 1;
      run += 1;
      bestStreak = Math.max(bestStreak, run);
    } else if (date !== ctx.today) {
      // Today is still in progress, so an unfinished today never breaks a streak.
      run = 0;
    }
  }

  return {
    categoryId: category.id,
    scheduledDays,
    totalMinutes,
    scheduledMinutes,
    cappedMinutes,
    targetMinutes,
    efficiency: pct(cappedMinutes, targetMinutes),
    volume: pct(scheduledMinutes, targetMinutes),
    consistency: pct(hitDays, scheduledDays),
    showedUp: pct(showedUpDays, scheduledDays),
    avgPerDay: ratio(totalMinutes, scheduledDays),
    avgPerActiveDay: ratio(totalMinutes, activeDays),
    activeDays,
    hitDays,
    currentStreak: run,
    bestStreak,
    bestDay,
  };
}

/**
 * Daily efficiency for the heatmap: Σ min(actual, T) / Σ T over categories scheduled
 * that day. Returns `null` when nothing is scheduled (the neutral "no target" state).
 */
export function dailyEfficiency(
  categories: Category[],
  logs: Logs,
  date: DateKey,
  ctx: MetricContext,
): number | null {
  let capped = 0;
  let target = 0;
  for (const c of categories) {
    if (!isScheduled(c, date, ctx)) continue;
    const t = targetOn(c, date);
    capped += Math.min(minutesOn(logs, date, c.id), t);
    target += t;
  }
  return pct(capped, target);
}

export function dayTotal(logs: Logs, date: DateKey, categoryIds?: Set<string>): number {
  const entries = logs[date]?.entries;
  if (!entries) return 0;
  let sum = 0;
  for (const [id, m] of Object.entries(entries)) {
    if (categoryIds && !categoryIds.has(id)) continue;
    if (Number.isFinite(m) && m > 0) sum += m;
  }
  return sum;
}

/** Sum of targets for categories scheduled on a date. */
export function dayTarget(categories: Category[], date: DateKey, ctx: MetricContext): number {
  return categories.reduce((s, c) => (isScheduled(c, date, ctx) ? s + targetOn(c, date) : s), 0);
}

export function gradeFor(score: number | null): Grade | null {
  if (score == null || !Number.isFinite(score)) return null;
  if (score >= 95) return 'A+';
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 55) return 'C';
  if (score >= 40) return 'D';
  return 'F';
}

/**
 * Discipline Score = 0.7 × target-weighted average Efficiency + 0.3 × average Consistency.
 * Target-weighting means a 3h category matters three times as much as a 1h one.
 */
export function disciplineScore(stats: CategoryStats[]): {
  efficiency: number | null;
  consistency: number | null;
  score: number | null;
} {
  const scored = stats.filter((s) => s.scheduledDays > 0 && s.targetMinutes > 0);
  if (scored.length === 0) return { efficiency: null, consistency: null, score: null };
  const capped = scored.reduce((s, x) => s + x.cappedMinutes, 0);
  const target = scored.reduce((s, x) => s + x.targetMinutes, 0);
  const efficiency = (capped / target) * 100;
  const consistency = scored.reduce((s, x) => s + (x.consistency ?? 0), 0) / scored.length;
  return { efficiency, consistency, score: 0.7 * efficiency + 0.3 * consistency };
}

export function periodSummary(
  categories: Category[],
  logs: Logs,
  range: DateRange,
  ctx: MetricContext,
): PeriodSummary {
  const perCategory = categories.map((c) => categoryStats(c, logs, range, ctx));
  const { efficiency, consistency, score } = disciplineScore(perCategory);
  return {
    range,
    perCategory,
    efficiency,
    consistency,
    score,
    grade: gradeFor(score),
    totalMinutes: perCategory.reduce((s, x) => s + x.totalMinutes, 0),
    targetMinutes: perCategory.reduce((s, x) => s + x.targetMinutes, 0),
  };
}

/** Difference between two metric values; `null` if either side is missing. */
export function delta(current: number | null, previous: number | null): number | null {
  if (current == null || previous == null) return null;
  if (!Number.isFinite(current) || !Number.isFinite(previous)) return null;
  return current - previous;
}

/** Relative change in percent (e.g. -18 for an 18% fall). `null` if previous is 0. */
export function relativeChange(current: number | null, previous: number | null): number | null {
  if (current == null || previous == null || previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

/**
 * Overall streak: consecutive days on which every scheduled category hit its target.
 * Days with nothing scheduled are skipped; an unfinished today never breaks it.
 */
export function overallStreak(
  categories: Category[],
  logs: Logs,
  range: DateRange,
  ctx: MetricContext,
): { current: number; best: number } {
  const end = range.end < ctx.today ? range.end : ctx.today;
  let run = 0;
  let best = 0;
  for (const date of eachDayKey(range.start, end)) {
    const eff = dailyEfficiency(categories, logs, date, ctx);
    if (eff == null) continue;
    if (eff >= 100) {
      run += 1;
      best = Math.max(best, run);
    } else if (date !== ctx.today) {
      run = 0;
    }
  }
  return { current: run, best };
}

/** Heatmap bucket 0–4 for a daily efficiency; `null` means "no target". */
export function heatLevel(efficiency: number | null): 0 | 1 | 2 | 3 | 4 | null {
  if (efficiency == null) return null;
  if (efficiency <= 0) return 0;
  if (efficiency < 40) return 1;
  if (efficiency < 70) return 2;
  if (efficiency < 90) return 3;
  return 4;
}
