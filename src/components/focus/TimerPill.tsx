import { Link } from 'react-router-dom';
import { elapsedOf, formatClock, useTimer } from '@/store/timer';
import { useStore } from '@/store';
import { useNow } from './useNow';

export function TimerPill() {
  const t = useTimer();
  const now = useNow(t.active, 1000);
  const category = useStore((s) => s.categories.find((c) => c.id === t.categoryId));
  if (!t.active || !category) return null;
  const left = t.durationMin * 60_000 - elapsedOf(t, now);
  return (
    <Link
      to="/focus"
      className="num flex items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5 text-xs hover:border-accent/50"
      aria-label={`Focus timer: ${formatClock(left)} left on ${category.name}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${t.startedAt ? 'animate-pulse' : ''}`}
        style={{ background: category.color }}
      />
      {formatClock(left)}
    </Link>
  );
}
