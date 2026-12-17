import { useMemo } from 'react';
import { gameStats, type GameStats } from '@/lib/game';
import { questsFor, type Quest } from '@/lib/quests';
import { useStore } from './index';
import { useAllCategories, useMetricContext } from './selectors';

export function useGame(): GameStats & { quests: Quest[] } {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  return useMemo(
    () => ({
      ...gameStats(categories, logs, ctx),
      quests: questsFor(categories, logs, ctx.today, ctx),
    }),
    [categories, logs, ctx],
  );
}
