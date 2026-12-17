import { describe, expect, it } from 'vitest';
import { dailySeries, efficiencyTrend, weekdayPattern } from '@/lib/series';
import { buildHighlights } from '@/lib/insights';
import { periodSummary } from '@/lib/metrics';
import type { MetricContext } from '@/types';
import { cat, logsOf } from './helpers';

const ctx: MetricContext = { today: '2026-12-17', trackingStartDate: '2026-11-01' };

describe('series', () => {
  const a = cat({ id: 'a', dailyTargetMinutes: 60 });

  it('builds daily rows with zeroed future days', () => {
    const rows = dailySeries(
      [a],
      logsOf({ '2026-12-16': { a: 45 } }),
      {
        start: '2026-12-15',
        end: '2026-12-18',
      },
      ctx,
    );
    expect(rows.map((r) => r.total)).toEqual([0, 45, 0, 0]);
    expect(rows[3].future).toBe(true);
    expect(rows[3].target).toBe(0);
    expect(rows[0].target).toBe(60);
  });

  it('builds a cumulative efficiency trend', () => {
    const rows = efficiencyTrend(
      [a],
      logsOf({ '2026-12-01': { a: 60 } }),
      {
        start: '2026-12-01',
        end: '2026-12-31',
      },
      ctx,
    );
    expect(rows).toHaveLength(17);
    expect(rows[0].a).toBe(100);
    expect(rows[1].a).toBe(50);
  });

  it('averages minutes per weekday', () => {
    const rows = weekdayPattern(
      [a],
      logsOf({ '2026-12-14': { a: 60 } }),
      {
        start: '2026-12-01',
        end: '2026-12-31',
      },
      ctx,
    );
    // Mondays in Dec 1–17: 7th and 14th
    expect(rows[1].days).toBe(2);
    expect(rows[1].avgMinutes).toBe(30);
  });

  it('builds plain-language highlights including month-over-month falls', () => {
    const f = cat({ id: 'f', name: 'Content Creation', dailyTargetMinutes: 60 });
    const nov: Record<string, Record<string, number>> = {};
    for (let d = 1; d <= 30; d++) nov[`2026-11-${String(d).padStart(2, '0')}`] = { f: 60 };
    const decLogs: Record<string, Record<string, number>> = {};
    for (let d = 1; d <= 17; d++)
      decLogs[`2026-12-${String(d).padStart(2, '0')}`] = { f: d % 2 ? 60 : 30 };
    const logs = logsOf({ ...nov, ...decLogs });
    const cur = periodSummary([f], logs, { start: '2026-12-01', end: '2026-12-31' }, ctx);
    const prev = periodSummary([f], logs, { start: '2026-11-01', end: '2026-11-30' }, ctx);
    const hl = buildHighlights([f], logs, '2026-12', cur, prev, ctx);
    expect(hl.some((h) => /Content Creation fell \d+% vs November/.test(h.text))).toBe(true);
  });
});
