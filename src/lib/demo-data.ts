import type { Category, DateKey, Logs } from '@/types';
import { addDaysKey, eachDayKey, weekdayOf } from './dates';
import { defaultCategories } from '@/store/defaults';

/** Small deterministic PRNG (mulberry32) so demo data is stable per day. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOTES = [
  'Deep work block in the morning. Felt sharp.',
  'Slow start, picked up after lunch.',
  'Travel day, did what I could.',
  'Solved two hard graph problems.',
  'Shipped the landing page draft.',
  'Low energy. Rested early.',
  'Great flow state in the evening.',
];

// Per-category behaviour: chance of showing up and typical fraction of target.
const PROFILE: Record<string, { show: number; mean: number; weekend: number }> = {
  DSA: { show: 0.95, mean: 1.08, weekend: 0.85 },
  AI: { show: 0.9, mean: 1.02, weekend: 0.75 },
  'Side Hustle': { show: 0.86, mean: 1.0, weekend: 0.95 },
  'M Business': { show: 0.82, mean: 1.05, weekend: 1.15 },
  'Content Creation': { show: 0.74, mean: 0.92, weekend: 0.8 },
};

export function generateDemoData(today: DateKey, days = 60) {
  const start = addDaysKey(today, -(days - 1));
  const categories: Category[] = defaultCategories(start).map((c) => ({
    ...c,
    id: `demo-${c.order}`,
  }));

  // Showcase target history: DSA started at 2h 30m and was raised to 3h 25 days ago.
  const dsa = categories[0];
  const raisedOn = addDaysKey(today, -25);
  dsa.targetHistory = [
    { from: start, minutes: 150 },
    { from: raisedOn, minutes: 180 },
  ];

  const seed = Number(today.replace(/-/g, ''));
  const rand = rng(seed);
  const logs: Logs = {};

  for (const date of eachDayKey(start, today)) {
    const weekend = [0, 6].includes(weekdayOf(date));
    const entries: Record<string, number> = {};
    // A slow week in the middle makes the charts tell a story.
    const slump = date >= addDaysKey(today, -38) && date <= addDaysKey(today, -33);
    for (const c of categories) {
      const p = PROFILE[c.name];
      const target = c.targetHistory.reduce(
        (t, h) => (h.from <= date ? h.minutes : t),
        c.dailyTargetMinutes,
      );
      const showChance = p.show * (weekend ? 0.85 : 1) * (slump ? 0.5 : 1);
      if (date === today && rand() < 0.5) continue; // today is still in progress
      if (rand() > showChance) continue;
      const factor = p.mean * (weekend ? p.weekend : 1) * (0.7 + rand() * 0.6);
      const minutes = Math.round((target * factor) / 15) * 15;
      if (minutes > 0) entries[c.id] = Math.min(minutes, 8 * 60);
    }
    const note = rand() < 0.12 ? NOTES[Math.floor(rand() * NOTES.length)] : undefined;
    if (Object.keys(entries).length || note) {
      logs[date] = { date, entries, note, updatedAt: new Date().toISOString() };
    }
  }

  return { categories, logs, trackingStartDate: start };
}
