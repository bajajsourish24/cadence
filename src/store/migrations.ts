import type { Category, Logs, Settings } from '@/types';

export const SCHEMA_VERSION = 2;

export type PersistedState = {
  schemaVersion: number;
  onboarded: boolean;
  categories: Category[];
  logs: Logs;
  settings: Settings;
  demoBackup: { categories: Category[]; logs: Logs; settings: Settings } | null;
};

type Loose = Record<string, unknown>;

/**
 * Upgrade persisted data from any older schema to the current one.
 * v1 → v2: categories gain `targetHistory` (seeded from their current target).
 */
export function migrate(raw: unknown, fromVersion: number): PersistedState {
  const state = (raw && typeof raw === 'object' ? { ...(raw as Loose) } : {}) as Loose;

  if (fromVersion < 2) {
    const categories = Array.isArray(state.categories) ? (state.categories as Loose[]) : [];
    state.categories = categories.map((c) => ({
      ...c,
      archived: Boolean(c.archived),
      targetHistory:
        Array.isArray(c.targetHistory) && c.targetHistory.length > 0
          ? c.targetHistory
          : [{ from: c.createdAt, minutes: c.dailyTargetMinutes }],
    }));
  }

  state.schemaVersion = SCHEMA_VERSION;
  state.onboarded = Boolean(state.onboarded);
  state.logs = (state.logs as Logs | undefined) ?? {};
  state.demoBackup = (state.demoBackup as PersistedState['demoBackup']) ?? null;
  return state as unknown as PersistedState;
}
