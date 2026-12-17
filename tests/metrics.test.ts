import { describe, expect, it } from 'vitest';
import {
  categoryStats,
  dailyEfficiency,
  delta,
  disciplineScore,
  gradeFor,
  heatLevel,
  isScheduled,
  overallStreak,
  periodSummary,
  relativeChange,
  targetOn,
} from '@/lib/metrics';
import { formatPct } from '@/lib/format';
import type { MetricContext } from '@/types';
import { cat, logsOf } from './helpers';

const ctx: MetricContext = { today: '2026-12-17', trackingStartDate: '2026-12-01' };
const dec = { start: '2026-12-01', end: '2026-12-31' };

describe('scheduling', () => {
  const dsa = cat({ id: 'dsa', dailyTargetMinutes: 180, createdAt: '2026-12-05' });

  it('never counts future days', () => {
    expect(isScheduled(dsa, '2026-12-18', ctx)).toBe(false);
    expect(isScheduled(dsa, '2026-12-17', ctx)).toBe(true);
  });

  it('never counts days before tracking start or creation', () => {
    expect(isScheduled(dsa, '2026-12-04', ctx)).toBe(false);
    const early = cat({ id: 'e' });
    expect(isScheduled(early, '2026-11-30', ctx)).toBe(false);
  });

  it('respects active weekdays', () => {
    const weekdaysOnly = cat({ id: 'w', activeWeekdays: [1, 2, 3, 4, 5] });
    expect(isScheduled(weekdaysOnly, '2026-12-13', ctx)).toBe(false); // Sunday
    expect(isScheduled(weekdaysOnly, '2026-12-14', ctx)).toBe(true); // Monday
    const s = categoryStats(weekdaysOnly, {}, dec, ctx);
    // Dec 1–17 2026 has 13 weekdays
    expect(s.scheduledDays).toBe(13);
  });

  it('stops scheduling on and after archival', () => {
    const a = cat({ id: 'a', archived: true, archivedAt: '2026-12-10' });
    expect(isScheduled(a, '2026-12-09', ctx)).toBe(true);
    expect(isScheduled(a, '2026-12-10', ctx)).toBe(false);
    expect(categoryStats(a, {}, dec, ctx).scheduledDays).toBe(9);
  });
});

describe('efficiency, volume and capping', () => {
  const c = cat({ id: 'c', dailyTargetMinutes: 60 });

  it('counts unlogged scheduled days as zero', () => {
    const s = categoryStats(c, logsOf({ '2026-12-01': { c: 60 } }), dec, ctx);
    expect(s.scheduledDays).toBe(17);
    expect(s.efficiency).toBeCloseTo((60 / (60 * 17)) * 100);
  });

  it('caps overachievement per day so a binge cannot hide skipped days', () => {
    const range = { start: '2026-12-01', end: '2026-12-05' };
    const logs = logsOf({ '2026-12-01': { c: 480 } });
    const s = categoryStats(c, logs, range, ctx);
    expect(s.scheduledDays).toBe(5);
    expect(s.efficiency).toBeCloseTo(20); // 60 / 300
    expect(s.volume).toBeCloseTo(160); // 480 / 300, uncapped
    expect(s.consistency).toBeCloseTo(20);
    expect(s.showedUp).toBeCloseTo(20);
  });

  it('computes averages', () => {
    const range = { start: '2026-12-01', end: '2026-12-04' };
    const logs = logsOf({ '2026-12-01': { c: 30 }, '2026-12-02': { c: 90 } });
    const s = categoryStats(c, logs, range, ctx);
    expect(s.totalMinutes).toBe(120);
    expect(s.avgPerDay).toBe(30); // 120 / 4 scheduled
    expect(s.avgPerActiveDay).toBe(60); // 120 / 2 active
    expect(s.efficiency).toBeCloseTo(((30 + 60) / 240) * 100);
    expect(s.bestDay).toEqual({ date: '2026-12-02', minutes: 90 });
  });

  it('returns null (shown as —) for zero scheduled days, never NaN or Infinity', () => {
    const future = categoryStats(c, {}, { start: '2027-01-01', end: '2027-01-31' }, ctx);
    expect(future.scheduledDays).toBe(0);
    expect(future.efficiency).toBeNull();
    expect(future.volume).toBeNull();
    expect(future.consistency).toBeNull();
    expect(future.avgPerDay).toBeNull();
    expect(future.avgPerActiveDay).toBeNull();
    expect(formatPct(future.efficiency)).toBe('—');
    expect(formatPct(NaN)).toBe('—');
    expect(formatPct(Infinity)).toBe('—');
  });

  it('excludes a category with a zero target from scores', () => {
    const zero = cat({ id: 'z', dailyTargetMinutes: 0 });
    const s = categoryStats(zero, logsOf({ '2026-12-02': { z: 50 } }), dec, ctx);
    expect(s.scheduledDays).toBe(0);
    expect(s.efficiency).toBeNull();
    expect(s.totalMinutes).toBe(50);
    const sum = periodSummary([zero], logsOf({}), dec, ctx);
    expect(sum.score).toBeNull();
    expect(sum.grade).toBeNull();
  });

  it('handles empty data', () => {
    const sum = periodSummary([], {}, dec, ctx);
    expect(sum.score).toBeNull();
    expect(sum.totalMinutes).toBe(0);
  });
});

describe('target history', () => {
  const c = cat({
    id: 'h',
    dailyTargetMinutes: 120,
    targetHistory: [
      { from: '2020-01-01', minutes: 60 },
      { from: '2026-12-10', minutes: 120 },
    ],
  });

  it('uses the target in effect on each date', () => {
    expect(targetOn(c, '2026-12-09')).toBe(60);
    expect(targetOn(c, '2026-12-10')).toBe(120);
    expect(targetOn(c, '2019-01-01')).toBe(60);
  });

  it('does not rewrite past months when the target changes', () => {
    const logs = logsOf({ '2026-11-15': { h: 60 } });
    const nov = categoryStats(
      c,
      logs,
      { start: '2026-11-01', end: '2026-11-30' },
      {
        ...ctx,
        trackingStartDate: '2026-11-01',
      },
    );
    expect(nov.targetMinutes).toBe(60 * 30);
    expect(nov.hitDays).toBe(1);
  });

  it('mixes targets inside a range', () => {
    const range = { start: '2026-12-08', end: '2026-12-11' };
    const logs = logsOf({
      '2026-12-08': { h: 60 },
      '2026-12-09': { h: 60 },
      '2026-12-10': { h: 60 },
      '2026-12-11': { h: 120 },
    });
    const s = categoryStats(c, logs, range, ctx);
    expect(s.targetMinutes).toBe(60 + 60 + 120 + 120);
    expect(s.cappedMinutes).toBe(60 + 60 + 60 + 120);
    expect(s.hitDays).toBe(3);
  });
});

describe('streaks', () => {
  const c = cat({ id: 's', dailyTargetMinutes: 30, activeWeekdays: [1, 2, 3, 4, 5] });

  it('ignores unscheduled days (weekends do not break a streak)', () => {
    // Thu 10, Fri 11, (Sat 12, Sun 13 off), Mon 14, Tue 15
    const logs = logsOf({
      '2026-12-10': { s: 30 },
      '2026-12-11': { s: 45 },
      '2026-12-14': { s: 30 },
      '2026-12-15': { s: 30 },
      '2026-12-16': { s: 30 },
    });
    const s = categoryStats(c, logs, dec, ctx);
    expect(s.currentStreak).toBe(5);
    expect(s.bestStreak).toBe(5);
  });

  it('does not break the current streak for an unfinished today', () => {
    const logs = logsOf({
      '2026-12-15': { s: 30 },
      '2026-12-16': { s: 30 },
      '2026-12-17': { s: 5 },
    });
    expect(categoryStats(c, logs, dec, ctx).currentStreak).toBe(2);
  });

  it('breaks on a missed scheduled day', () => {
    const logs = logsOf({
      '2026-12-01': { s: 30 },
      '2026-12-02': { s: 30 },
      '2026-12-03': { s: 30 },
      '2026-12-16': { s: 30 },
    });
    const s = categoryStats(c, logs, dec, ctx);
    expect(s.bestStreak).toBe(3);
    expect(s.currentStreak).toBe(1);
  });

  it('computes an overall streak across categories', () => {
    const a = cat({ id: 'a', dailyTargetMinutes: 30 });
    const b = cat({ id: 'b', dailyTargetMinutes: 30 });
    const logs = logsOf({
      '2026-12-15': { a: 30, b: 30 },
      '2026-12-16': { a: 30, b: 30 },
      '2026-12-14': { a: 30 },
    });
    expect(overallStreak([a, b], logs, dec, ctx)).toEqual({ current: 2, best: 2 });
  });
});

describe('daily efficiency and heatmap', () => {
  const a = cat({ id: 'a', dailyTargetMinutes: 180 });
  const b = cat({ id: 'b', dailyTargetMinutes: 60, activeWeekdays: [1, 2, 3, 4, 5] });

  it('weights by target and caps per category', () => {
    const logs = logsOf({ '2026-12-16': { a: 300, b: 30 } });
    // (180 + 30) / 240
    expect(dailyEfficiency([a, b], logs, '2026-12-16', ctx)).toBeCloseTo(87.5);
  });

  it('only counts categories scheduled that day', () => {
    const logs = logsOf({ '2026-12-13': { a: 90, b: 60 } }); // Sunday
    expect(dailyEfficiency([a, b], logs, '2026-12-13', ctx)).toBeCloseTo(50);
  });

  it('returns null when nothing is scheduled (future day)', () => {
    expect(dailyEfficiency([a, b], {}, '2026-12-25', ctx)).toBeNull();
  });

  it('maps efficiency to 5 heat steps plus none', () => {
    expect(heatLevel(null)).toBeNull();
    expect(heatLevel(0)).toBe(0);
    expect(heatLevel(1)).toBe(1);
    expect(heatLevel(39.9)).toBe(1);
    expect(heatLevel(40)).toBe(2);
    expect(heatLevel(69.9)).toBe(2);
    expect(heatLevel(70)).toBe(3);
    expect(heatLevel(89.9)).toBe(3);
    expect(heatLevel(90)).toBe(4);
    expect(heatLevel(140)).toBe(4);
  });
});

describe('discipline score and grade', () => {
  it('is 0.7 × target-weighted efficiency + 0.3 × average consistency', () => {
    const a = cat({ id: 'a', dailyTargetMinutes: 180 });
    const b = cat({ id: 'b', dailyTargetMinutes: 60 });
    const range = { start: '2026-12-16', end: '2026-12-17' };
    const logs = logsOf({
      '2026-12-16': { a: 180, b: 0 },
      '2026-12-17': { a: 180, b: 60 },
    });
    const sum = periodSummary([a, b], logs, range, ctx);
    // efficiency = (360 + 60) / (360 + 120) = 87.5
    expect(sum.efficiency).toBeCloseTo(87.5);
    // consistency: a 100%, b 50% -> 75
    expect(sum.consistency).toBeCloseTo(75);
    expect(sum.score).toBeCloseTo(0.7 * 87.5 + 0.3 * 75);
    expect(sum.grade).toBe('B'); // 83.75
  });

  it('grades at the boundaries', () => {
    expect(gradeFor(95)).toBe('A+');
    expect(gradeFor(94.99)).toBe('A');
    expect(gradeFor(85)).toBe('A');
    expect(gradeFor(70)).toBe('B');
    expect(gradeFor(55)).toBe('C');
    expect(gradeFor(40)).toBe('D');
    expect(gradeFor(39.9)).toBe('F');
    expect(gradeFor(null)).toBeNull();
    expect(gradeFor(NaN)).toBeNull();
  });

  it('returns nulls with nothing scored', () => {
    expect(disciplineScore([])).toEqual({ efficiency: null, consistency: null, score: null });
  });
});

describe('deltas', () => {
  it('computes month-over-month deltas safely', () => {
    expect(delta(80, 70)).toBe(10);
    expect(delta(null, 70)).toBeNull();
    expect(delta(80, null)).toBeNull();
    expect(relativeChange(82, 100)).toBeCloseTo(-18);
    expect(relativeChange(50, 0)).toBeNull();
  });
});
