import { motion } from 'framer-motion';
import { BADGES } from '@/lib/badges';
import type { GameStats } from '@/lib/game';
import { cn } from '@/lib/cn';
import { BadgeIcon } from './BadgeIcon';

export function BadgeGrid({ g }: { g: GameStats }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {BADGES.map((b, i) => {
        const p = b.progress(g);
        const unlocked = p >= 1;
        return (
          <motion.li
            key={b.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (i % 8) * 0.04, duration: 0.4 }}
            whileHover={{ y: -3 }}
            className={cn(
              'glass relative flex flex-col items-center rounded-card border p-4 text-center',
              unlocked
                ? 'border-accent/30 shadow-[0_0_30px_-12px_rgb(168_85_247/0.6)]'
                : 'border-border/70',
            )}
          >
            <BadgeIcon badge={b} unlocked={unlocked} size={60} />
            <p className={cn('mt-3 text-[13px] font-semibold', !unlocked && 'text-muted')}>
              {b.name}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-muted">{b.description}</p>
            <span className="mt-2 text-[10px] font-medium uppercase tracking-[0.14em] text-subtle">
              {b.tier}
            </span>
            {!unlocked && (
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-border">
                <div
                  className="h-full rounded-full bg-accent/70"
                  style={{ width: `${p * 100}%` }}
                />
              </div>
            )}
          </motion.li>
        );
      })}
    </ul>
  );
}
