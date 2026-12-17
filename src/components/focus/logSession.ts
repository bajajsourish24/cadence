import { randomPick, TARGET_LINES } from '@/lib/quotes';
import { todayKey } from '@/lib/dates';
import { useStore } from '@/store';
import { useUi } from '@/store/ui';

const SESSION_LINES = [
  'Session banked. That focus is now permanent progress.',
  'Deep work done. Your brain just levelled up a little.',
  'Locked in and finished. That is the whole game.',
  ...TARGET_LINES.slice(0, 3),
];

/** Adds a finished focus session to today's log and shows a reward. */
export function logSession(categoryId: string, minutes: number) {
  const m = Math.round(minutes);
  if (m <= 0) return;
  const store = useStore.getState();
  const category = store.categories.find((c) => c.id === categoryId);
  if (!category) return;
  store.addMinutes(todayKey(), categoryId, m);
  const ui = useUi.getState();
  ui.markLog();
  if (store.settings.celebrations !== false) {
    ui.celebrate([{ kind: 'session', category, minutes: m, line: randomPick(SESSION_LINES) }]);
  }
}
