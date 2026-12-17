import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useUi } from '@/store/ui';
import { useGame } from '@/store/useGame';

/** Compact level + XP bar for the top bar, with a floating "+XP" when you earn some. */
export function LevelPill() {
  const g = useGame();
  const pulse = useUi((s) => s.xpPulse);
  const gain = useUi((s) => s.lastGain);
  return (
    <Link
      to="/progress"
      data-xp-target
      className="group relative flex items-center gap-2.5 rounded-full border border-border bg-surface/60 py-1 pl-1 pr-3 transition-colors hover:border-accent/50"
    >
      <span className="sr-only">Level</span>
      <motion.span
        key={`lvl-${pulse}`}
        initial={{ scale: pulse ? 1.25 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 12 }}
        className="num flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-semibold text-white shadow-[0_0_14px_rgb(168_85_247/0.5)]"
      >
        {g.level}
      </motion.span>
      <span className="hidden flex-col sm:flex">
        <span className="text-[11px] font-medium leading-none">{g.title}</span>
        <span className="mt-1 h-1 w-20 overflow-hidden rounded-full bg-border">
          <motion.span
            className="block h-full rounded-full bg-brand"
            initial={false}
            animate={{ width: `${Math.round(g.progress * 100)}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </span>
      </span>
      <AnimatePresence>
        {pulse > 0 && gain > 0 && (
          <motion.span
            key={pulse}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: [0, 1, 1, 0], y: -26 }}
            transition={{ duration: 1.4, times: [0, 0.15, 0.7, 1] }}
            className="num pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 whitespace-nowrap text-xs font-semibold text-fuchsia-400"
          >
            +{gain} XP
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
