import type { DateKey } from '@/types';

export const HEAT_LABELS = ['0%', '1–39%', '40–69%', '70–89%', '90%+'] as const;

export function heatBg(level: 0 | 1 | 2 | 3 | 4 | null): string {
  return level == null ? 'rgb(var(--heat-none))' : `rgb(var(--heat-${level}))`;
}

export function isStrongHeat(level: number | null): boolean {
  return level != null && level >= 3;
}

export type DayInfo = {
  date: DateKey;
  efficiency: number | null;
  level: 0 | 1 | 2 | 3 | 4 | null;
  total: number;
  parts: Array<{ id: string; color: string; minutes: number }>;
};
