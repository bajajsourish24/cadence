import type { Category, Logs, Settings } from '@/types';

export type CloudData = {
  onboarded: boolean;
  categories: Category[];
  logs: Logs;
  settings: Settings;
};

/**
 * Combine this device's unsynced changes with what is in the cloud.
 * - Days: whichever side edited the day most recently wins.
 * - Categories: union by id; this device's version wins for ids on both sides.
 * - Settings: this device's (the user just changed them here).
 */
export function mergeData(local: CloudData, remote: CloudData): CloudData {
  const logs: Logs = { ...remote.logs };
  for (const [date, log] of Object.entries(local.logs)) {
    const other = logs[date];
    if (!other || log.updatedAt >= other.updatedAt) logs[date] = log;
  }
  const byId = new Map<string, Category>();
  for (const c of remote.categories) byId.set(c.id, c);
  for (const c of local.categories) byId.set(c.id, c);
  const categories = [...byId.values()]
    .sort((a, b) => a.order - b.order)
    .map((c, i) => ({ ...c, order: i }));
  return {
    onboarded: local.onboarded || remote.onboarded,
    categories,
    logs,
    settings: local.settings,
  };
}

export type Plan =
  | { kind: 'replace-local' } // take the cloud copy
  | { kind: 'push-local' } // cloud is empty or older; upload ours
  | { kind: 'merge' } // both changed
  | { kind: 'reset-local' } // this device holds someone else's data and the cloud is empty
  | { kind: 'nothing' };

/**
 * Decide what to do when a user signs in or the app pulls fresh data.
 * `ownerId` is whose data this device currently holds (null = nobody's yet).
 */
export function planSync(args: {
  userId: string;
  ownerId: string | null;
  dirty: boolean;
  localHasData: boolean;
  remoteExists: boolean;
  remoteRevision: number;
  knownRevision: number;
}): Plan {
  const { userId, ownerId, dirty, localHasData, remoteExists, remoteRevision, knownRevision } =
    args;
  const foreign = ownerId !== null && ownerId !== userId;
  if (foreign) return remoteExists ? { kind: 'replace-local' } : { kind: 'reset-local' };
  if (!remoteExists) return localHasData ? { kind: 'push-local' } : { kind: 'nothing' };
  if (!localHasData) return { kind: 'replace-local' };
  // Same owner, or first sign-in with guest data on this device.
  if (ownerId === null) return { kind: 'merge' };
  if (remoteRevision === knownRevision) return dirty ? { kind: 'push-local' } : { kind: 'nothing' };
  return dirty ? { kind: 'merge' } : { kind: 'replace-local' };
}
