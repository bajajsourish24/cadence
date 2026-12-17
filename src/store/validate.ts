import { dataSchema } from '@/lib/export';
import type { PersistedState } from './migrations';
import { SCHEMA_VERSION } from './migrations';

/** Returns the persisted state if it is well formed, otherwise null. */
export function validatePersisted(raw: unknown): PersistedState | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const main = dataSchema.safeParse(r);
  if (!main.success) return null;
  let demoBackup: PersistedState['demoBackup'] = null;
  if (r.demoBackup) {
    const demo = dataSchema.safeParse(r.demoBackup);
    if (demo.success) demoBackup = demo.data;
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    onboarded: Boolean(r.onboarded),
    categories: main.data.categories,
    logs: main.data.logs,
    settings: main.data.settings,
    demoBackup,
  };
}
