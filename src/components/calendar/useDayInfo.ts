import { useMemo } from 'react';
import { eachDayKey } from '@/lib/dates';
import { dailyEfficiency, heatLevel, minutesOn } from '@/lib/metrics';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import type { DateKey } from '@/types';
import type { DayInfo } from './heat';

/** Per-day heat + logged parts for a date span, memoized on logs and categories. */
export function useDayInfo(start: DateKey, end: DateKey): Map<DateKey, DayInfo> {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  return useMemo(() => {
    const map = new Map<DateKey, DayInfo>();
    for (const date of eachDayKey(start, end)) {
      const efficiency = dailyEfficiency(categories, logs, date, ctx);
      const parts = categories
        .map((c) => ({ id: c.id, color: c.color, minutes: minutesOn(logs, date, c.id) }))
        .filter((p) => p.minutes > 0);
      map.set(date, {
        date,
        efficiency,
        level: heatLevel(efficiency),
        total: parts.reduce((s, p) => s + p.minutes, 0),
        parts,
      });
    }
    return map;
  }, [start, end, categories, logs, ctx]);
}
