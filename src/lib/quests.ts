/** Daily quests: three small, achievable goals per day, chosen deterministically from the date. */
import type { Category, DateKey, Logs, MetricContext } from '@/types';
import { addDaysKey } from './dates';
import { isScheduled, minutesOn, targetOn } from './metrics';

export type Quest = {
  id: string;
  title: string;
  xp: number;
  progress: number;
  done: boolean;
  detail: string;
};

type Ctx = {
  scheduled: Category[];
  hits: number;
  total: number;
  yesterday: number;
  note: boolean;
  logs: Logs;
  date: DateKey;
};

type Template = {
  id: string;
  xp: number;
  make: (c: Ctx, pick: number) => Omit<Quest, 'id' | 'xp' | 'done'> | null;
};

const fmt = (m: number) =>
  m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`;

const TEMPLATES: Template[] = [
  {
    id: 'two-targets',
    xp: 40,
    make: (c) =>
      c.scheduled.length >= 2
        ? { title: 'Double down', detail: 'Hit 2 targets today', progress: Math.min(1, c.hits / 2) }
        : null,
  },
  {
    id: 'deep-block',
    xp: 30,
    make: (c) => ({
      title: 'Deep block',
      detail: 'Log 2 hours in total',
      progress: Math.min(1, c.total / 120),
    }),
  },
  {
    id: 'show-up-all',
    xp: 50,
    make: (c) => {
      if (c.scheduled.length < 2) return null;
      const n = c.scheduled.filter((x) => minutesOn(c.logs, c.date, x.id) > 0).length;
      return {
        title: 'Full attendance',
        detail: 'Log time in every focus area',
        progress: n / c.scheduled.length,
      };
    },
  },
  {
    id: 'reflect',
    xp: 20,
    make: (c) => ({
      title: 'Reflect',
      detail: 'Write a note about your day',
      progress: c.note ? 1 : 0,
    }),
  },
  {
    id: 'beat-yesterday',
    xp: 40,
    make: (c) =>
      c.yesterday > 0
        ? {
            title: 'Beat yesterday',
            detail: `Log more than ${fmt(c.yesterday)}`,
            progress: Math.min(1, c.total / (c.yesterday + 1)),
          }
        : null,
  },
  {
    id: 'focus-one',
    xp: 30,
    make: (c, pick) => {
      if (c.scheduled.length === 0) return null;
      const cat = c.scheduled[pick % c.scheduled.length];
      const t = targetOn(cat, c.date);
      return {
        title: `${cat.name} mission`,
        detail: `Hit your ${fmt(t)} ${cat.name} target`,
        progress: Math.min(1, minutesOn(c.logs, c.date, cat.id) / t),
      };
    },
  },
  {
    id: 'flawless',
    xp: 60,
    make: (c) =>
      c.scheduled.length >= 2
        ? {
            title: 'Flawless',
            detail: 'Hit every target today',
            progress: c.hits / c.scheduled.length,
          }
        : null,
  },
];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function questsFor(
  categories: Category[],
  logs: Logs,
  date: DateKey,
  ctx: MetricContext,
): Quest[] {
  if (date < ctx.trackingStartDate || date > ctx.today) return [];
  const scheduled = categories.filter((c) => isScheduled(c, date, ctx));
  const sum = (d: DateKey) => categories.reduce((s, c) => s + minutesOn(logs, d, c.id), 0);
  const c: Ctx = {
    scheduled,
    hits: scheduled.filter((x) => minutesOn(logs, date, x.id) >= targetOn(x, date)).length,
    total: sum(date),
    yesterday: sum(addDaysKey(date, -1)),
    note: Boolean(logs[date]?.note),
    logs,
    date,
  };
  const seed = hash(date);
  const order = TEMPLATES.map((t, i) => ({ t, k: hash(`${date}:${i}`) })).sort((a, b) => a.k - b.k);
  const out: Quest[] = [];
  for (const { t } of order) {
    if (out.length === 3) break;
    const q = t.make(c, seed);
    if (q) out.push({ ...q, id: t.id, xp: t.xp, done: q.progress >= 1 });
  }
  return out;
}
