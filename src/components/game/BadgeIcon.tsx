import { Lock } from 'lucide-react';
import { BADGE_ICONS } from './badge-icons';
import { TIER_COLORS, type Badge } from '@/lib/badges';
import { cn } from '@/lib/cn';

export function BadgeIcon({
  badge,
  unlocked = true,
  size = 56,
}: {
  badge: Badge;
  unlocked?: boolean;
  size?: number;
}) {
  const Icon = BADGE_ICONS[badge.icon];
  const [a, b] = TIER_COLORS[badge.tier];
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center',
        !unlocked && 'grayscale',
      )}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 64 64" width={size} height={size} className="absolute inset-0">
        <defs>
          <linearGradient id={`g-${badge.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        </defs>
        <path
          d="M32 3 L56 17 L56 47 L32 61 L8 47 L8 17 Z"
          fill={unlocked ? `url(#g-${badge.id})` : 'rgb(var(--elevated))'}
          stroke={unlocked ? 'rgba(255,255,255,0.35)' : 'rgb(var(--border))'}
          strokeWidth="2"
          opacity={unlocked ? 1 : 0.9}
        />
        <path d="M32 9 L51 20 L51 44 L32 55 L13 44 L13 20 Z" fill="rgba(0,0,0,0.18)" />
      </svg>
      {unlocked ? (
        Icon && (
          <Icon
            className="relative text-white drop-shadow"
            style={{ width: size * 0.38, height: size * 0.38 }}
            strokeWidth={2.2}
          />
        )
      ) : (
        <Lock className="relative text-subtle" style={{ width: size * 0.3, height: size * 0.3 }} />
      )}
    </span>
  );
}
