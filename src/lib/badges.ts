import type { GameStats } from './game';

export type Tier = 'bronze' | 'silver' | 'gold' | 'legend';

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: string;
  tier: Tier;
  /** 0–1 progress toward unlocking */
  progress: (s: GameStats) => number;
};

const ratio = (v: number, goal: number) => Math.min(1, v / goal);

export const BADGES: Badge[] = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'Log your first session.',
    icon: 'Footprints',
    tier: 'bronze',
    progress: (s) => ratio(s.daysLogged, 1),
  },
  {
    id: 'bullseye',
    name: 'Bullseye',
    description: 'Hit a daily target for the first time.',
    icon: 'Target',
    tier: 'bronze',
    progress: (s) => ratio(s.targetsHit, 1),
  },
  {
    id: 'reflective',
    name: 'Reflective',
    description: 'Write notes on 5 different days.',
    icon: 'NotebookPen',
    tier: 'bronze',
    progress: (s) => ratio(s.notes, 5),
  },
  {
    id: 'on-fire',
    name: 'On Fire',
    description: 'Reach a 3-day streak.',
    icon: 'Flame',
    tier: 'bronze',
    progress: (s) => ratio(s.bestStreak, 3),
  },
  {
    id: 'questor',
    name: 'Quest Starter',
    description: 'Complete 5 daily quests.',
    icon: 'ScrollText',
    tier: 'bronze',
    progress: (s) => ratio(s.questsDone, 5),
  },
  {
    id: 'week-warrior',
    name: 'Week Warrior',
    description: 'Reach a 7-day streak.',
    icon: 'Swords',
    tier: 'silver',
    progress: (s) => ratio(s.bestStreak, 7),
  },
  {
    id: 'flawless',
    name: 'Flawless',
    description: 'Hit every target in a single day.',
    icon: 'Gem',
    tier: 'silver',
    progress: (s) => ratio(s.perfectDays, 1),
  },
  {
    id: 'half-century',
    name: 'Half Century',
    description: 'Log 50 hours in total.',
    icon: 'Hourglass',
    tier: 'silver',
    progress: (s) => ratio(s.totalMinutes, 50 * 60),
  },
  {
    id: 'comeback',
    name: 'Comeback Kid',
    description: 'Return after 3+ days away and log again.',
    icon: 'RotateCcw',
    tier: 'silver',
    progress: (s) => (s.comeback ? 1 : 0),
  },
  {
    id: 'overdrive',
    name: 'Overdrive',
    description: 'Go 50% past a target on 5 days.',
    icon: 'Zap',
    tier: 'silver',
    progress: (s) => ratio(s.overachieverDays, 5),
  },
  {
    id: 'weekend',
    name: 'Weekend Warrior',
    description: 'Have a perfect Saturday and Sunday back to back.',
    icon: 'Mountain',
    tier: 'gold',
    progress: (s) => (s.weekendWarrior ? 1 : 0),
  },
  {
    id: 'fortnight',
    name: 'Unbreakable',
    description: 'Reach a 14-day streak.',
    icon: 'Shield',
    tier: 'gold',
    progress: (s) => ratio(s.bestStreak, 14),
  },
  {
    id: 'perfect-10',
    name: 'Perfect Ten',
    description: 'Have 10 perfect days.',
    icon: 'Crown',
    tier: 'gold',
    progress: (s) => ratio(s.perfectDays, 10),
  },
  {
    id: 'century',
    name: 'Centurion',
    description: 'Log 100 hours in total.',
    icon: 'Medal',
    tier: 'gold',
    progress: (s) => ratio(s.totalMinutes, 100 * 60),
  },
  {
    id: 'level-10',
    name: 'Double Digits',
    description: 'Reach level 10.',
    icon: 'Rocket',
    tier: 'gold',
    progress: (s) => ratio(s.level, 10),
  },
  {
    id: 'monk',
    name: 'Monk Mode',
    description: 'Reach a 30-day streak.',
    icon: 'Brain',
    tier: 'legend',
    progress: (s) => ratio(s.bestStreak, 30),
  },
  {
    id: 'thousand',
    name: '1000 Hours',
    description: 'Log 1,000 hours. Mastery territory.',
    icon: 'Trophy',
    tier: 'legend',
    progress: (s) => ratio(s.totalMinutes, 1000 * 60),
  },
];

export function unlockedBadges(s: GameStats): Set<string> {
  return new Set(BADGES.filter((b) => b.progress(s) >= 1).map((b) => b.id));
}

export const TIER_COLORS: Record<Tier, [string, string]> = {
  bronze: ['#F59E0B', '#B45309'],
  silver: ['#E2E8F0', '#64748B'],
  gold: ['#FDE047', '#EAB308'],
  legend: ['#C084FC', '#22D3EE'],
};
