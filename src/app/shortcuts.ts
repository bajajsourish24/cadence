import { useEffect } from 'react';

export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function isOverlayOpen(): boolean {
  return Boolean(document.querySelector('[role="dialog"], [role="alertdialog"]'));
}

/** Register single-key shortcuts that ignore typing, modifiers and open overlays. */
export function useKeyboardShortcuts(map: Record<string, () => void>, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingTarget(e.target)) return;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const fn = map[key] ?? map[e.key];
      if (!fn) return;
      if (isOverlayOpen() && key !== '?') return;
      e.preventDefault();
      fn();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [map, enabled]);
}

export const SHORTCUTS: Array<{ keys: string[]; label: string }> = [
  { keys: ['T'], label: 'Go to Today' },
  { keys: ['F'], label: 'Go to Focus timer' },
  { keys: ['P'], label: 'Go to Progress' },
  { keys: ['C'], label: 'Go to Calendar' },
  { keys: ['I'], label: 'Go to Insights' },
  { keys: ['N'], label: 'Log time for today' },
  { keys: ['←', '→'], label: 'Previous / next month (Calendar, Insights)' },
  { keys: ['?'], label: 'Show keyboard shortcuts' },
  { keys: ['Esc'], label: 'Close sheet or dialog' },
];
