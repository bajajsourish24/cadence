import { motion, useReducedMotion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { CountUp } from '@/components/ui/CountUp';
import { formatMinutes } from '@/lib/format';
import type { Category } from '@/types';

export type OrbitItem = { category: Category; minutes: number; target: number };

const SIZE = 340;
const C = SIZE / 2;

/**
 * Today as a little solar system: every focus area is an orbit that fills as you
 * log time, a comet rides the end of each arc, and the core ignites when all
 * targets are hit.
 */
export function OrbitHero({
  items,
  efficiency,
  total,
  target,
  streak,
}: {
  items: OrbitItem[];
  efficiency: number | null;
  total: number;
  target: number;
  streak: number;
}) {
  const reduce = useReducedMotion();
  const shown = items.slice(0, 6);
  const gap = shown.length > 4 ? 19 : 24;
  const outer = C - 14;
  const perfect = efficiency != null && efficiency >= 100;
  const eff = efficiency ?? 0;

  return (
    <figure
      className="relative mx-auto aspect-square w-full max-w-[340px]"
      aria-label={`Today: ${efficiency == null ? 'rest day' : `${Math.round(eff)}% of targets`}, ${formatMinutes(total)} of ${formatMinutes(target)} logged`}
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        aria-hidden
      >
        <defs>
          <radialGradient id="core-glow">
            <stop offset="0%" stopColor={perfect ? '#fde68a' : '#a78bfa'} stopOpacity="0.9" />
            <stop offset="55%" stopColor={perfect ? '#f59e0b' : '#6366f1'} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          {shown.map(({ category }) => (
            <filter
              key={category.id}
              id={`glow-${category.id}`}
              x="-50%"
              y="-50%"
              width="200%"
              height="200%"
            >
              <feGaussianBlur stdDeviation="3.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}
        </defs>

        <motion.circle
          cx={C}
          cy={C}
          r={outer - shown.length * gap + 4}
          fill="url(#core-glow)"
          animate={reduce ? undefined : { scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
          transition={{ duration: perfect ? 1.6 : 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: 'center' }}
        />

        {shown.map(({ category, minutes, target: t }, i) => {
          const r = outer - i * gap;
          const circ = 2 * Math.PI * r;
          const pct = t > 0 ? Math.min(1, minutes / t) : minutes > 0 ? 1 : 0;
          const angle = pct * 360 - 90;
          const cx = C + r * Math.cos((angle * Math.PI) / 180);
          const cy = C + r * Math.sin((angle * Math.PI) / 180);
          const full = pct >= 1;
          return (
            <g key={category.id}>
              <circle
                cx={C}
                cy={C}
                r={r}
                fill="none"
                stroke="currentColor"
                className="text-border"
                strokeWidth={9}
                opacity={0.55}
              />
              <motion.circle
                cx={C}
                cy={C}
                r={r}
                fill="none"
                stroke={category.color}
                strokeWidth={9}
                strokeLinecap="round"
                strokeDasharray={circ}
                initial={{ strokeDashoffset: circ }}
                animate={{ strokeDashoffset: circ * (1 - pct) }}
                transition={{ duration: 1.4, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                transform={`rotate(-90 ${C} ${C})`}
                filter={full ? `url(#glow-${category.id})` : undefined}
              />
              {pct > 0.02 && (
                <motion.circle
                  r={full ? 6 : 5}
                  fill="#fff"
                  initial={{ opacity: 0, cx: C, cy: C - r }}
                  animate={{ opacity: 1, cx, cy }}
                  transition={{ duration: 1.4, delay: 0.15 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    filter: `drop-shadow(0 0 6px ${category.color}) drop-shadow(0 0 12px ${category.color})`,
                  }}
                />
              )}
            </g>
          );
        })}

        {/* Slow-turning orbit dust */}
        {!reduce && (
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: `${C}px ${C}px` }}
          >
            {Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2;
              const rr = outer + 9 + (i % 3) * 3;
              return (
                <circle
                  key={i}
                  cx={C + rr * Math.cos(a)}
                  cy={C + rr * Math.sin(a)}
                  r={i % 4 === 0 ? 1.4 : 0.8}
                  fill="#fff"
                  opacity={0.35}
                />
              );
            })}
          </motion.g>
        )}
      </svg>

      <figcaption className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {efficiency == null ? (
          <span className="text-sm text-muted">Rest day</span>
        ) : (
          <>
            <span className="num text-5xl font-semibold leading-none tracking-tight md:text-6xl">
              <CountUp value={Math.round(eff)} />
              <span className="text-2xl text-muted">%</span>
            </span>
            <span className="num mt-1.5 text-xs text-muted">
              {formatMinutes(total)} / {formatMinutes(target)}
            </span>
          </>
        )}
        {streak > 0 && (
          <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-[11px] font-medium text-orange-600 dark:text-orange-300">
            <Flame className="h-3 w-3" aria-hidden /> {streak}-day streak
          </span>
        )}
      </figcaption>
    </figure>
  );
}
