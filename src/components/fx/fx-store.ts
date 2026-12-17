import { create } from 'zustand';

export type Burst = {
  id: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
  color: string;
  label?: string;
};
type FxState = { bursts: Burst[] };
export const useFx = create<FxState>()(() => ({ bursts: [] }));
let seq = 1;

/**
 * Send a stream of glowing particles from a point on screen to the XP pill in the
 * top bar, so logging time visibly "feeds" your level.
 */
export function flyToXp(from: { x: number; y: number }, color: string, label?: string) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const target = document.querySelector('[data-xp-target]')?.getBoundingClientRect();
  const tx = target ? target.left + target.width / 2 : window.innerWidth - 120;
  const ty = target ? target.top + target.height / 2 : 28;
  const b = { id: seq++, x: from.x, y: from.y, tx, ty, color, label };
  useFx.setState((s) => ({ bursts: [...s.bursts, b] }));
  window.setTimeout(
    () => useFx.setState((s) => ({ bursts: s.bursts.filter((x) => x.id !== b.id) })),
    1600,
  );
}
