import { describe, expect, it } from 'vitest';
import { dayXp, gameStats, levelFor, titleFor, xpForLevel, XP } from '@/lib/game';
import { questsFor } from '@/lib/quests';
import { BADGES, unlockedBadges } from '@/lib/badges';
import { generateDemoData } from '@/lib/demo-data';
import type { MetricContext } from '@/types';
import { cat, logsOf } from './helpers';

const ctx: MetricContext = { today: '2026-12-17', trackingStartDate: '2026-12-01' };
const a = cat({ id: 'a', dailyTargetMinutes: 60 });
const b = cat({ id: 'b', dailyTargetMinutes: 120 });

describe('XP', () => {
  it('awards minutes, target bonuses and a perfect-day bonus', () => {
    const logs = logsOf({ '2026-12-10': { a: 60, b: 120 } });
    const d = dayXp([a, b], logs, '2026-12-10', ctx);
    expect(d.minutes).toBe(180);
    expect(d.targets).toBe(2 * XP.targetHit);
    expect(d.perfect).toBe(XP.perfectDay);
    expect(d.total).toBe(d.minutes + d.targets + d.perfect + d.quests);
  });

  it('caps minute XP at 1.5x the target so marathons cannot farm XP', () => {
    const d = dayXp([a], logsOf({ '2026-12-10': { a: 600 } }), '2026-12-10', ctx);
    expect(d.minutes).toBe(90);
  });

  it('gives no XP for empty or future days', () => {
    expect(dayXp([a], {}, '2026-12-10', ctx).total).toBe(0);
    expect(questsFor([a], {}, '2026-12-25', ctx)).toEqual([]);
  });
});

describe('levels', () => {
  it('has increasing thresholds', () => {
    expect(xpForLevel(1)).toBe(0);
    for (let l = 2; l < 40; l++) expect(xpForLevel(l + 1)).toBeGreaterThan(xpForLevel(l));
  });

  it('maps XP to a level and progress', () => {
    expect(levelFor(0)).toMatchObject({ level: 1, progress: 0 });
    const l = levelFor(xpForLevel(5) + 1);
    expect(l.level).toBe(5);
    expect(l.progress).toBeGreaterThan(0);
    expect(l.progress).toBeLessThan(1);
  });

  it('names levels', () => {
    expect(titleFor(1)).toBe('Rookie');
    expect(titleFor(5)).toBe('Grinder');
    expect(titleFor(30)).toBe('Legend');
  });
});

describe('quests', () => {
  it('picks three deterministic quests and tracks progress', () => {
    const logs = logsOf({ '2026-12-16': { a: 30 }, '2026-12-17': { a: 60, b: 120 } });
    const q1 = questsFor([a, b], logs, '2026-12-17', ctx);
    const q2 = questsFor([a, b], logs, '2026-12-17', ctx);
    expect(q1).toHaveLength(3);
    expect(q1.map((q) => q.id)).toEqual(q2.map((q) => q.id));
    for (const q of q1) {
      expect(q.progress).toBeGreaterThanOrEqual(0);
      expect(q.progress).toBeLessThanOrEqual(1);
    }
  });
});

describe('game stats and badges', () => {
  it('derives stats and unlocks badges from demo history', () => {
    const demo = generateDemoData('2026-12-17');
    const s = gameStats(demo.categories, demo.logs, {
      today: '2026-12-17',
      trackingStartDate: demo.trackingStartDate,
    });
    expect(s.xp).toBeGreaterThan(5000);
    expect(s.level).toBeGreaterThan(3);
    expect(s.daysLogged).toBeGreaterThan(50);
    const unlocked = unlockedBadges(s);
    expect(unlocked.has('first-step')).toBe(true);
    expect(unlocked.has('bullseye')).toBe(true);
    expect(unlocked.has('thousand')).toBe(false);
    expect(BADGES.length).toBeGreaterThanOrEqual(15);
  });

  it('is empty for a fresh start', () => {
    const s = gameStats([a], {}, ctx);
    expect(s.xp).toBe(0);
    expect(s.level).toBe(1);
    expect(unlockedBadges(s).size).toBe(0);
  });
});
