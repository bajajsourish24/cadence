import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Flame, Sparkles, Trophy } from 'lucide-react';
import { CategoryIcon } from '@/components/ui/CategoryIcon';

const HEAT = [4, 3, 4, 2, 4, 4, 1, 3, 4, 4, 3, 4, 0, 4, 3, 2, 4, 4, 4, 3, 4, 1, 4, 3, 4, 4, 2, 4];

/** Floating product composition with parallax layers. */
export function HeroVisual() {
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -80]);
  const y2 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -150]);
  const y3 = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -40]);
  const rotate = useTransform(scrollY, [0, 600], [0, reduce ? 0 : -4]);

  return (
    <div className="relative mx-auto h-[400px] w-full max-w-[520px] sm:h-[460px]" aria-hidden>
      <motion.div
        style={{ y: y3, rotate }}
        className="glass absolute left-[6%] top-[6%] w-[78%] rounded-[20px] border border-white/10 p-5 shadow-sheet"
      >
        <div className="flex items-center gap-4">
          <div className="relative h-24 w-24">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="rgb(var(--border))"
                strokeWidth="9"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="url(#hg)"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray="264"
                initial={{ strokeDashoffset: 264 }}
                animate={{ strokeDashoffset: 40 }}
                transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.3 }}
              />
              <defs>
                <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#22d3ee" />
                  <stop offset="0.5" stopColor="#a855f7" />
                  <stop offset="1" stopColor="#6366f1" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="num text-2xl font-semibold">85</span>
              <span className="text-[10px] text-muted">% today</span>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted">Good evening, Aarav</p>
            <p className="num text-2xl font-semibold">
              6h 50m <span className="text-sm font-normal text-muted">of 8h</span>
            </p>
            <p className="mt-1 text-xs text-muted">Strong day. Close it out.</p>
          </div>
        </div>
        <div className="mt-4 space-y-2.5">
          {[
            ['DSA', '#6366F1', 'Code2', 100],
            ['Physics', '#06B6D4', 'Atom', 72],
            ['Gym', '#22C55E', 'Dumbbell', 55],
          ].map(([name, color, icon, pct], i) => (
            <div key={name as string} className="flex items-center gap-3">
              <CategoryIcon icon={icon as string} color={color as string} size="sm" />
              <div className="flex-1">
                <div className="h-1.5 overflow-hidden rounded-full bg-border">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: color as string }}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ delay: 0.6 + i * 0.15, duration: 0.9 }}
                  />
                </div>
              </div>
              <span className="text-[11px] text-muted">{name as string}</span>
            </div>
          ))}
        </div>
      </motion.div>

      <motion.div style={{ y: y2 }} className="absolute right-0 top-[44%] w-[56%]">
        <div className="glass animate-[float_6s_ease-in-out_infinite] rounded-[18px] border border-white/10 p-4 shadow-sheet">
          <p className="mb-2 text-[11px] text-muted">December streak map</p>
          <div className="grid grid-cols-7 gap-1.5">
            {HEAT.map((h, i) => (
              <motion.span
                key={i}
                className="block aspect-square rounded-[4px]"
                style={{ background: `rgb(var(--heat-${h}))` }}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.02 }}
              />
            ))}
          </div>
        </div>
      </motion.div>

      <motion.div style={{ y: y1 }} className="absolute bottom-[2%] left-0 w-[62%]">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 1.4, type: 'spring', stiffness: 220, damping: 18 }}
          className="glass relative overflow-hidden rounded-[16px] border border-white/10 p-3.5 shadow-sheet"
        >
          <div className="absolute inset-x-0 top-0 h-0.5 bg-brand" />
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-300 to-orange-500">
              <Trophy className="h-4 w-4 text-white" />
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-[13px] font-semibold">
                Week Warrior unlocked <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
              </p>
              <p className="text-[11px] text-muted">7-day streak. Most people quit on day 3.</p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        style={{ y: y2 }}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.1, type: 'spring' }}
        className="absolute right-[4%] top-0 flex items-center gap-2 rounded-full border border-white/10 bg-brand px-3.5 py-2 text-xs font-semibold text-white shadow-[0_0_40px_rgb(168_85_247/0.55)]"
      >
        <Flame className="h-4 w-4" /> Level 12 · Disciplined
      </motion.div>
    </div>
  );
}
