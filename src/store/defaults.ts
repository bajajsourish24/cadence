import type { Category, DateKey, Settings } from '@/types';

export const CATEGORY_PALETTE = [
  '#6366F1',
  '#F59E0B',
  '#06B6D4',
  '#EC4899',
  '#22C55E',
  '#8B5CF6',
  '#14B8A6',
  '#F97316',
  '#3B82F6',
  '#A3A3A3',
] as const;

export const ALL_WEEKDAYS = [0, 1, 2, 3, 4, 5, 6];

const DEFAULTS: Array<{ name: string; hours: number; icon: string }> = [
  { name: 'DSA', hours: 3, icon: 'Code2' },
  { name: 'AI', hours: 2, icon: 'Brain' },
  { name: 'Side Hustle', hours: 1, icon: 'Rocket' },
  { name: 'M Business', hours: 1, icon: 'Briefcase' },
  { name: 'Content Creation', hours: 1, icon: 'Film' },
];

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function makeCategory(
  input: Pick<Category, 'name' | 'color' | 'icon' | 'dailyTargetMinutes'> &
    Partial<Pick<Category, 'activeWeekdays' | 'order' | 'id'>>,
  createdAt: DateKey,
): Category {
  return {
    id: input.id ?? newId(),
    name: input.name,
    color: input.color,
    icon: input.icon,
    dailyTargetMinutes: input.dailyTargetMinutes,
    activeWeekdays: input.activeWeekdays ?? ALL_WEEKDAYS,
    createdAt,
    archived: false,
    order: input.order ?? 0,
    targetHistory: [{ from: createdAt, minutes: input.dailyTargetMinutes }],
  };
}

export function defaultCategories(createdAt: DateKey): Category[] {
  return DEFAULTS.map((d, i) =>
    makeCategory(
      {
        name: d.name,
        color: CATEGORY_PALETTE[i],
        icon: d.icon,
        dailyTargetMinutes: d.hours * 60,
        order: i,
      },
      createdAt,
    ),
  );
}

export function defaultSettings(today: DateKey): Settings {
  return { theme: 'dark', weekStartsOn: 1, trackingStartDate: today };
}
