import { describe, expect, it } from 'vitest';
import { mergeData, planSync, type CloudData } from '@/lib/cloud/merge';
import { defaultCategories, defaultSettings } from '@/store/defaults';

const today = '2026-12-17';
const base = (): CloudData => ({
  onboarded: true,
  categories: defaultCategories(today).slice(0, 2),
  logs: {},
  settings: defaultSettings(today),
});

describe('planSync', () => {
  const p = (o: Partial<Parameters<typeof planSync>[0]>) =>
    planSync({
      userId: 'u1',
      ownerId: 'u1',
      dirty: false,
      localHasData: true,
      remoteExists: true,
      remoteRevision: 3,
      knownRevision: 3,
      ...o,
    }).kind;

  it('never mixes another user’s data into this account', () => {
    expect(p({ ownerId: 'u2' })).toBe('replace-local');
    expect(p({ ownerId: 'u2', remoteExists: false })).toBe('reset-local');
  });
  it('uploads guest data to a brand-new account', () => {
    expect(p({ ownerId: null, remoteExists: false })).toBe('push-local');
  });
  it('merges guest data into an existing account', () => {
    expect(p({ ownerId: null })).toBe('merge');
  });
  it('pulls when only the cloud changed, pushes when only this device changed', () => {
    expect(p({ remoteRevision: 4 })).toBe('replace-local');
    expect(p({ dirty: true })).toBe('push-local');
    expect(p({ dirty: true, remoteRevision: 4 })).toBe('merge');
    expect(p({})).toBe('nothing');
  });
  it('takes the cloud copy on a fresh device', () => {
    expect(p({ ownerId: null, localHasData: false })).toBe('replace-local');
  });
});

describe('mergeData', () => {
  it('keeps the most recently edited version of each day and every category', () => {
    const local = base();
    const remote = { ...base(), categories: local.categories.map((c) => ({ ...c })) };
    const [a, b] = local.categories;
    local.logs['2026-12-16'] = {
      date: '2026-12-16',
      entries: { [a.id]: 60 },
      updatedAt: '2026-12-16T10:00:00Z',
    };
    remote.logs['2026-12-16'] = {
      date: '2026-12-16',
      entries: { [a.id]: 30 },
      updatedAt: '2026-12-16T09:00:00Z',
    };
    remote.logs['2026-12-15'] = {
      date: '2026-12-15',
      entries: { [b.id]: 45 },
      updatedAt: '2026-12-15T09:00:00Z',
    };
    local.logs['2026-12-14'] = {
      date: '2026-12-14',
      entries: { [b.id]: 90 },
      updatedAt: '2026-12-14T09:00:00Z',
    };
    remote.categories = [...remote.categories, { ...a, id: 'remote-only', name: 'Gym', order: 5 }];
    const m = mergeData(local, remote);
    expect(m.logs['2026-12-16'].entries[a.id]).toBe(60);
    expect(m.logs['2026-12-15'].entries[b.id]).toBe(45);
    expect(m.logs['2026-12-14'].entries[b.id]).toBe(90);
    expect(m.categories.map((c) => c.name)).toContain('Gym');
    expect(m.categories.map((c) => c.order)).toEqual([0, 1, 2]);
  });
});
