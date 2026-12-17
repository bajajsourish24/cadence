import { useMemo } from 'react';
import { addMonthsKey, daysInMonth, monthKeyOf, monthRange } from '@/lib/dates';
import { periodSummary, type PeriodSummary } from '@/lib/metrics';
import type { DateRange, MonthKey } from '@/types';
import { useStore } from './index';
import { useAllCategories, useMetricContext } from './selectors';

/**
 * Summary for a month plus the previous month. For the current month the comparison
 * uses the same elapsed day-span of last month, so mid-month deltas are fair.
 */
export function useMonthComparison(month: MonthKey): {
  current: PeriodSummary;
  previous: PeriodSummary;
  currentRange: DateRange;
  previousRange: DateRange;
} {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);

  return useMemo(() => {
    const currentRange = monthRange(month);
    const prevMonth = addMonthsKey(month, -1);
    let previousRange = monthRange(prevMonth);
    if (monthKeyOf(ctx.today) === month) {
      const day = Math.min(Number(ctx.today.slice(8, 10)), daysInMonth(prevMonth));
      previousRange = {
        start: previousRange.start,
        end: `${prevMonth}-${String(day).padStart(2, '0')}`,
      };
    }
    return {
      current: periodSummary(categories, logs, currentRange, ctx),
      previous: periodSummary(categories, logs, previousRange, ctx),
      currentRange,
      previousRange,
    };
  }, [categories, logs, ctx, month]);
}
