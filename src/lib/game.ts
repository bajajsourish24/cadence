/**
 * Cadence game layer: XP, levels and lifetime stats. Everything is derived from logs
 * (never stored), so it can't drift and editing a past day re-scores it honestly.
 */
import type { Category, DateKey, Logs, MetricContext } from '@/types';
import { eachDayKey, weekdayOf } from './dates';
import { categoryStats, isScheduled, minutesOn, targetOn } from './metrics';
import { questsFor } from './quests';

export const XP = {
  /** XP per minute logged, counted up to 1.5× the target so marathons can't farm XP. */
  perMinute: 1,
  overflowCap: 1.5,
  /** Cap for categories with no target. */
  untargetedCap: 120,
  targetHit: 25,
  perfectDay: 50,
} as const;

export type DayXp = {
  minutes: number;
  targets: number;
  perfect: number;
  quests: number;
  questsDone: number;
  total: number;
  hits: number;
};

export function dayXp(
  categories: Category[],
  logs: Logs,
  date: DateKey,
  ctx: MetricContext,
): DayXp {
  let minutes = 0;
  let hits = 0;
  let scheduled = 0;
  for (const c of categories) {
    const m = minutesOn(logs, date, c.id);
    const sched = isScheduled(c, date, ctx);
    const t = targetOn(c, date);
    const cap = t > 0 ? t * XP.overflowCap : XP.untargetedCap;
    minutes += Math.min(m, cap) * XP.perMinute;
    if (sched) {
      scheduled += 1;
      if (m >= t) hits += 1;
    }
  }
  const targets = hits * XP.targetHit;
  const perfect = scheduled > 0 && hits === scheduled ? XP.perfectDay : 0;
  const done = questsFor(categories, logs, date, ctx).filter((q) => q.done);
  const quests = done.reduce((s, q) => s + q.xp, 0);
  const total = Math.round(minutes + targets + perfect + quests);
  return {
    minutes: Math.round(minutes),
    targets,
    perfect,
    quests,
    questsDone: done.length,
    total,
    hits,
  };
}

/** Cumulative XP needed to reach a level. Level 1 starts at 0. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round(250 * Math.pow(level - 1, 1.6));
}

export function levelFor(xp: number): {
  level: number;
  current: number;
  next: number;
  progress: number;
} {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level += 1;
  const current = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, current, next, progress: (xp - current) / (next - current) };
}

const TITLES: Array<[number, string]> = [
  [30, 'Legend'],
  [25, 'Master'],
  [20, 'Elite'],
  [16, 'Relentless'],
  [12, 'Disciplined'],
  [8, 'Focused'],
  [5, 'Grinder'],
  [3, 'Apprentice'],
  [1, 'Rookie'],
];

/** The next rank above `level`, or null at the top. */
export function nextRank(level: number): { level: number; title: string } | null {
  const next = [...TITLES].reverse().find(([min]) => min > level);
  return next ? { level: next[0], title: next[1] } : null;
}

export function titleFor(level: number): string {
  return TITLES.find(([min]) => level >= min)?.[1] ?? 'Rookie';
}

export type GameStats = {
  xp: number;
  level: number;
  title: string;
  progress: number;
  xpIntoLevel: number;
  xpForNext: number;
  totalMinutes: number;
  daysLogged: number;
  targetsHit: number;
  perfectDays: number;
  bestStreak: number;
  currentStreak: number;
  notes: number;
  weekendWarrior: boolean;
  overachieverDays: number;
  comeback: boolean;
  questsDone: number;
  todayXp: DayXp;
  xpByDay: Array<{ date: DateKey; xp: number }>;
};

export function gameStats(categories: Category[], logs: Logs, ctx: MetricContext): GameStats {
  const days = eachDayKey(ctx.trackingStartDate, ctx.today);
  let xp = 0;
  let totalMinutes = 0;
  let daysLogged = 0;
  let targetsHit = 0;
  let perfectDays = 0;
  let notes = 0;
  let overachieverDays = 0;
  let questsDone = 0;
  let weekendWarrior = false;
  let comeback = false;
  let gap = 0;
  let todayXp: DayXp = {
    minutes: 0,
    targets: 0,
    perfect: 0,
    quests: 0,
    questsDone: 0,
    total: 0,
    hits: 0,
  };
  const xpByDay: GameStats['xpByDay'] = [];
  let prevPerfectSat = false;

  for (const date of days) {
    const d = dayXp(categories, logs, date, ctx);
    xp += d.total;
    xpByDay.push({ date, xp: d.total });
    if (date === ctx.today) todayXp = d;
    targetsHit += d.hits;
    if (d.perfect) perfectDays += 1;
    questsDone += d.questsDone;
    const log = logs[date];
    if (log?.note) notes += 1;
    const total = categories.reduce((s, c) => s + minutesOn(logs, date, c.id), 0);
    totalMinutes += total;
    if (total > 0) {
      if (gap >= 3) comeback = true;
      gap = 0;
      daysLogged += 1;
    } else if (date !== ctx.today) {
      gap += 1;
    }
    if (
      categories.some(
        (c) => targetOn(c, date) > 0 && minutesOn(logs, date, c.id) >= targetOn(c, date) * 1.5,
      )
    ) {
      overachieverDays += 1;
    }
    const wd = weekdayOf(date);
    if (wd === 6) prevPerfectSat = d.perfect > 0;
    if (wd === 0 && prevPerfectSat && d.perfect > 0) weekendWarrior = true;
    if (wd !== 6 && wd !== 0) prevPerfectSat = false;
  }

  let bestStreak = 0;
  let currentStreak = 0;
  const range = { start: ctx.trackingStartDate, end: ctx.today };
  for (const c of categories) {
    const s = categoryStats(c, logs, range, ctx);
    bestStreak = Math.max(bestStreak, s.bestStreak);
    if (!c.archived) currentStreak = Math.max(currentStreak, s.currentStreak);
  }

  const lvl = levelFor(xp);
  return {
    xp,
    level: lvl.level,
    title: titleFor(lvl.level),
    progress: lvl.progress,
    xpIntoLevel: xp - lvl.current,
    xpForNext: lvl.next - lvl.current,
    totalMinutes,
    daysLogged,
    targetsHit,
    perfectDays,
    bestStreak,
    currentStreak,
    notes,
    weekendWarrior,
    overachieverDays,
    comeback,
    questsDone,
    todayXp,
    xpByDay,
  };
}
