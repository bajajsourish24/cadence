import { motion } from 'framer-motion';
import { Flame, Zap } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CountUp } from '@/components/ui/CountUp';
import { Ring } from '@/components/ui/Ring';
import type { GameStats } from '@/lib/game';
import { nextRank } from '@/lib/game';

export function LevelCard({ g, compact }: { g: GameStats; compact?: boolean }) {
  const next = nextRank(g.level);
  return (
    <Card className="relative overflow-hidden p-5 md:p-6">
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-fuchsia-500/20 blur-3xl"
        aria-hidden
      />
      <div className="relative flex items-center gap-5">
        <Ring
          value={g.progress * 100}
          size={compact ? 92 : 120}
          stroke={compact ? 8 : 10}
          label={`Level ${g.level}, ${Math.round(g.progress * 100)}% to next level`}
        >
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted">Level</span>
          <span className={`num font-semibold leading-none ${compact ? 'text-3xl' : 'text-4xl'}`}>
            {g.level}
          </span>
        </Ring>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted">Your rank</p>
          <p
            className={`font-semibold tracking-tight text-gradient ${compact ? 'text-xl' : 'text-2xl md:text-3xl'}`}
          >
            {g.title}
          </p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-border/80">
            <motion.div
              className="h-full rounded-full bg-brand"
              initial={{ width: 0 }}
              animate={{ width: `${g.progress * 100}%` }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>
          <p className="num mt-1.5 text-xs text-muted">
            {g.xpIntoLevel.toLocaleString('en-IN')} / {g.xpForNext.toLocaleString('en-IN')} XP ·
            {next ? `next rank: ${next.title} at level ${next.level}` : 'top rank reached'}
          </p>
          {!compact && (
            <div className="mt-4 flex flex-wrap gap-4 text-[13px]">
              <span className="flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-fuchsia-400" aria-hidden />
                <CountUp className="num font-medium" value={g.xp} />{' '}
                <span className="text-muted">total XP</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 text-orange-400" aria-hidden />
                <span className="num font-medium">{g.currentStreak}</span>{' '}
                <span className="text-muted">day streak</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
