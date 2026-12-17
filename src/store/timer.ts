import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type TimerState = {
  categoryId: string | null;
  durationMin: number;
  /** Epoch ms when the current run started; null when paused or idle. */
  startedAt: number | null;
  /** Milliseconds already spent before the current run (pauses accumulate here). */
  elapsedMs: number;
  active: boolean;
  setCategory: (id: string) => void;
  setDuration: (min: number) => void;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

export const useTimer = create<TimerState>()(
  persist(
    (set, get) => ({
      categoryId: null,
      durationMin: 25,
      startedAt: null,
      elapsedMs: 0,
      active: false,
      setCategory: (categoryId) => set({ categoryId }),
      setDuration: (durationMin) => set({ durationMin: Math.max(1, Math.min(240, durationMin)) }),
      start: () => set({ startedAt: Date.now(), active: true }),
      pause: () => {
        const { startedAt, elapsedMs } = get();
        set({ startedAt: null, elapsedMs: elapsedMs + (startedAt ? Date.now() - startedAt : 0) });
      },
      reset: () => set({ startedAt: null, elapsedMs: 0, active: false }),
    }),
    { name: 'cadence-timer', storage: createJSONStorage(() => localStorage) },
  ),
);

export function elapsedOf(
  s: Pick<TimerState, 'startedAt' | 'elapsedMs'>,
  now = Date.now(),
): number {
  return s.elapsedMs + (s.startedAt ? now - s.startedAt : 0);
}

export function formatClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
