import { useEffect } from 'react';
import { chime } from '@/lib/sound';
import { burst } from '@/lib/confetti';
import { useStore } from '@/store';
import { elapsedOf, useTimer } from '@/store/timer';
import { logSession } from './logSession';

/** Runs in the background of the app shell and completes the focus timer on time. */
export function TimerEngine() {
  const running = useTimer((s) => s.startedAt !== null);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const t = useTimer.getState();
      if (!t.startedAt || !t.categoryId) return;
      if (elapsedOf(t) >= t.durationMin * 60_000) {
        const { categoryId, durationMin } = t;
        t.reset();
        logSession(categoryId, durationMin);
        burst('big');
        if (useStore.getState().settings.sounds !== false) chime('level');
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification('Focus session complete', {
              body: `${durationMin} minutes logged. Take a short break.`,
            });
          } catch {
            // Notifications are optional.
          }
        }
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [running]);
  return null;
}
