import { useEffect, useMemo, useState } from 'react';
import { todayKey } from '@/lib/dates';
import type { Category, DateKey, MetricContext } from '@/types';
import { useStore } from './index';

/** Today's local date key. Re-evaluates every 30s and when the tab regains focus. */
export function useToday(): DateKey {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const tick = () => setToday(todayKey());
    const id = window.setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return today;
}

export function useMetricContext(): MetricContext {
  const today = useToday();
  const trackingStartDate = useStore((s) => s.settings.trackingStartDate);
  return useMemo(() => ({ today, trackingStartDate }), [today, trackingStartDate]);
}

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.order - b.order);
}

/** All categories (archived included) in display order: used for history and metrics. */
export function useAllCategories(): Category[] {
  const categories = useStore((s) => s.categories);
  return useMemo(() => sortCategories(categories), [categories]);
}

/** Non-archived categories in display order: used for logging. */
export function useActiveCategories(): Category[] {
  const categories = useStore((s) => s.categories);
  return useMemo(() => sortCategories(categories.filter((c) => !c.archived)), [categories]);
}
