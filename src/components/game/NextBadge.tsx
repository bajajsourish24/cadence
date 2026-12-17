import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { BADGES } from '@/lib/badges';
import type { GameStats } from '@/lib/game';
import { BadgeIcon } from './BadgeIcon';

/** The locked badge you're closest to, to give a concrete next goal. */
export function NextBadge({ g }: { g: GameStats }) {
  const next = BADGES.map((b) => ({ b, p: b.progress(g) }))
    .filter((x) => x.p < 1)
    .sort((a, b) => b.p - a.p)[0];
  if (!next) return null;
  return (
    <Card className="p-5">
      <div className="flex items-center gap-4">
        <BadgeIcon badge={next.b} unlocked={false} size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Next badge</p>
          <p className="text-sm font-semibold">{next.b.name}</p>
          <p className="text-xs text-muted">{next.b.description}</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full bg-brand transition-[width] duration-500"
              style={{ width: `${next.p * 100}%` }}
            />
          </div>
        </div>
      </div>
      <Link to="/progress" className="mt-3 block text-right text-xs text-accent hover:underline">
        See all badges
      </Link>
    </Card>
  );
}
