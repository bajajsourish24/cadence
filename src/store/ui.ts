import { create } from 'zustand';
import type { Badge } from '@/lib/badges';
import type { Quest } from '@/lib/quests';
import type { Quote } from '@/lib/quotes';
import type { Category } from '@/types';

export type Celebration =
  | { id: number; kind: 'target'; category: Category; line: string; xp: number }
  | { id: number; kind: 'quest'; quest: Quest }
  | { id: number; kind: 'session'; category: Category; minutes: number; line: string }
  | { id: number; kind: 'perfect'; quote: Quote; line: string; xp: number }
  | { id: number; kind: 'level'; level: number; title: string; quote: Quote }
  | { id: number; kind: 'badge'; badge: Badge; asToast?: boolean };

type CelebrationInput = Celebration extends infer C
  ? C extends { id: number }
    ? Omit<C, 'id'>
    : never
  : never;

type UiState = {
  /** Increments whenever the user logs time, so the game watcher knows a change came from them. */
  logNonce: number;
  markLog: () => void;
  queue: Celebration[];
  /** Onboarding progress that must survive a remount (e.g. while signing in). */
  onboardingIntro: boolean;
  onboardingGuest: boolean;
  celebrate: (items: CelebrationInput[]) => void;
  dismiss: (id: number) => void;
  /** Bumps when XP is gained so the level pill can animate */
  xpPulse: number;
  pulseXp: (gain: number) => void;
  lastGain: number;
};

let seq = 1;

export const useUi = create<UiState>()((set) => ({
  logNonce: 0,
  markLog: () => set((s) => ({ logNonce: s.logNonce + 1 })),
  queue: [],
  onboardingIntro: true,
  onboardingGuest: false,
  celebrate: (items) =>
    set((s) => ({
      queue: [...s.queue, ...items.map((i) => ({ ...i, id: seq++ }) as Celebration)],
    })),
  dismiss: (id) => set((s) => ({ queue: s.queue.filter((c) => c.id !== id) })),
  xpPulse: 0,
  lastGain: 0,
  pulseXp: (gain) => set((s) => ({ xpPulse: s.xpPulse + 1, lastGain: gain })),
}));
