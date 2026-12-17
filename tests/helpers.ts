import type { Category, DayLog, Logs } from '@/types';

export function cat(partial: Partial<Category> & { id: string }): Category {
  const minutes = partial.dailyTargetMinutes ?? 60;
  return {
    name: partial.id.toUpperCase(),
    color: '#6366F1',
    icon: 'Code2',
    dailyTargetMinutes: minutes,
    activeWeekdays: [0, 1, 2, 3, 4, 5, 6],
    createdAt: '2020-01-01',
    archived: false,
    order: 0,
    targetHistory: [{ from: partial.createdAt ?? '2020-01-01', minutes }],
    ...partial,
  };
}

export function logsOf(map: Record<string, Record<string, number>>): Logs {
  const out: Logs = {};
  for (const [date, entries] of Object.entries(map)) {
    const log: DayLog = { date, entries, updatedAt: '2026-01-01T00:00:00.000Z' };
    out[date] = log;
  }
  return out;
}
