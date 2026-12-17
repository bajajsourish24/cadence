import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Category, DateKey, Logs, Settings } from '@/types';
import { todayKey } from '@/lib/dates';
import { generateDemoData } from '@/lib/demo-data';
import { defaultSettings, makeCategory } from './defaults';
import { migrate, SCHEMA_VERSION, type PersistedState } from './migrations';
import { validatePersisted } from './validate';

export type CategoryInput = Pick<
  Category,
  'name' | 'color' | 'icon' | 'dailyTargetMinutes' | 'activeWeekdays'
>;

type Actions = {
  completeOnboarding: (categories: Category[], userName?: string) => void;
  setMinutes: (date: DateKey, categoryId: string, minutes: number) => void;
  addMinutes: (date: DateKey, categoryId: string, delta: number) => void;
  setNote: (date: DateKey, note: string) => void;
  copyDay: (from: DateKey, to: DateKey) => void;
  clearDay: (date: DateKey) => void;
  addCategory: (input: CategoryInput, today: DateKey) => void;
  updateCategory: (id: string, patch: Partial<CategoryInput>, today: DateKey) => void;
  reorderCategories: (orderedIds: string[]) => void;
  archiveCategory: (id: string, today: DateKey) => void;
  restoreCategory: (id: string) => void;
  deleteCategory: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  replaceAll: (data: Pick<PersistedState, 'categories' | 'logs' | 'settings'>) => void;
  resetAll: () => void;
  loadDemo: (today: DateKey) => void;
  clearDemo: () => void;
};

export type StoreState = PersistedState & Actions;

const MAX_MINUTES_PER_DAY = 24 * 60;
const clampMinutes = (m: number) =>
  Math.max(0, Math.min(MAX_MINUTES_PER_DAY, Math.round(Number.isFinite(m) ? m : 0)));

export function initialState(): PersistedState {
  return {
    schemaVersion: SCHEMA_VERSION,
    onboarded: false,
    categories: [],
    logs: {},
    settings: defaultSettings(todayKey()),
    demoBackup: null,
  };
}

/** Write a day's entries immutably, dropping the day entirely when it becomes empty. */
function writeDay(
  logs: Logs,
  date: DateKey,
  update: (
    entries: Record<string, number>,
    note?: string,
  ) => {
    entries: Record<string, number>;
    note?: string;
  },
): Logs {
  const prev = logs[date];
  const next = update({ ...(prev?.entries ?? {}) }, prev?.note);
  for (const [k, v] of Object.entries(next.entries)) if (!v) delete next.entries[k];
  const note = next.note?.trim() ? next.note : undefined;
  const out = { ...logs };
  if (Object.keys(next.entries).length === 0 && !note) {
    delete out[date];
  } else {
    out[date] = { date, entries: next.entries, note, updatedAt: new Date().toISOString() };
  }
  return out;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      ...initialState(),

      completeOnboarding: (categories, userName) =>
        set((s) => ({
          onboarded: true,
          categories,
          settings: { ...s.settings, userName: userName?.trim() || undefined },
        })),

      setMinutes: (date, categoryId, minutes) =>
        set((s) => ({
          logs: writeDay(s.logs, date, (entries, note) => ({
            entries: { ...entries, [categoryId]: clampMinutes(minutes) },
            note,
          })),
        })),

      addMinutes: (date, categoryId, delta) => {
        const current = get().logs[date]?.entries[categoryId] ?? 0;
        get().setMinutes(date, categoryId, current + delta);
      },

      setNote: (date, note) =>
        set((s) => ({ logs: writeDay(s.logs, date, (entries) => ({ entries, note })) })),

      copyDay: (from, to) =>
        set((s) => {
          const source = s.logs[from];
          if (!source) return s;
          return {
            logs: writeDay(s.logs, to, (_e, note) => ({ entries: { ...source.entries }, note })),
          };
        }),

      clearDay: (date) =>
        set((s) => {
          const logs = { ...s.logs };
          delete logs[date];
          return { logs };
        }),

      addCategory: (input, today) =>
        set((s) => ({
          categories: [
            ...s.categories,
            makeCategory(
              { ...input, order: Math.max(-1, ...s.categories.map((c) => c.order)) + 1 },
              today < s.settings.trackingStartDate ? s.settings.trackingStartDate : today,
            ),
          ],
        })),

      updateCategory: (id, patch, today) =>
        set((s) => ({
          categories: s.categories.map((c) => {
            if (c.id !== id) return c;
            const next: Category = { ...c, ...patch };
            if (
              patch.dailyTargetMinutes !== undefined &&
              patch.dailyTargetMinutes !== c.dailyTargetMinutes
            ) {
              // Targets change from today forward; past days keep the old target.
              const from = today < c.createdAt ? c.createdAt : today;
              next.targetHistory = [
                ...c.targetHistory.filter((h) => h.from < from),
                { from, minutes: clampMinutes(patch.dailyTargetMinutes) },
              ];
            }
            return next;
          }),
        })),

      reorderCategories: (orderedIds) =>
        set((s) => ({
          categories: s.categories.map((c) => {
            const idx = orderedIds.indexOf(c.id);
            return idx === -1 ? c : { ...c, order: idx };
          }),
        })),

      archiveCategory: (id, today) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...c, archived: true, archivedAt: today } : c,
          ),
        })),

      restoreCategory: (id) =>
        set((s) => ({
          categories: s.categories.map((c) =>
            c.id === id ? { ...c, archived: false, archivedAt: undefined } : c,
          ),
        })),

      deleteCategory: (id) =>
        set((s) => {
          let logs = s.logs;
          for (const date of Object.keys(s.logs)) {
            if (id in s.logs[date].entries) {
              logs = writeDay(logs, date, (entries, note) => {
                delete entries[id];
                return { entries, note };
              });
            }
          }
          return { categories: s.categories.filter((c) => c.id !== id), logs };
        }),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      replaceAll: (data) =>
        set({
          categories: data.categories,
          logs: data.logs,
          settings: data.settings,
          onboarded: true,
          demoBackup: null,
        }),

      resetAll: () => set(initialState()),

      loadDemo: (today) =>
        set((s) => {
          const demo = generateDemoData(today);
          return {
            onboarded: true,
            categories: demo.categories,
            logs: demo.logs,
            settings: { ...s.settings, trackingStartDate: demo.trackingStartDate },
            // Keep the user's real data so "Clear demo data" can restore it.
            demoBackup: s.demoBackup ?? {
              categories: s.categories,
              logs: s.logs,
              settings: s.settings,
            },
          };
        }),

      clearDemo: () =>
        set((s) => {
          if (!s.demoBackup) return s;
          const { categories, logs, settings } = s.demoBackup;
          return {
            categories,
            logs,
            settings: { ...settings, theme: s.settings.theme },
            demoBackup: null,
            onboarded: categories.length > 0 || s.onboarded,
          };
        }),
    }),
    {
      name: 'cadence',
      version: SCHEMA_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s): PersistedState => ({
        schemaVersion: s.schemaVersion,
        onboarded: s.onboarded,
        categories: s.categories,
        logs: s.logs,
        settings: s.settings,
        demoBackup: s.demoBackup,
      }),
      migrate: (persisted, version) => migrate(persisted, version),
      // Never trust what is on disk: tampered or corrupt data is set aside, not loaded.
      merge: (persisted, current) => {
        const valid = validatePersisted(persisted);
        if (!valid) {
          if (persisted) {
            try {
              localStorage.setItem(`cadence-corrupt-${Date.now()}`, JSON.stringify(persisted));
            } catch {
              // Storage full; nothing more we can do.
            }
          }
          return current;
        }
        return { ...current, ...valid };
      },
    },
  ),
);
