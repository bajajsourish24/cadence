import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flame, Target, Trophy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LogoMark } from '@/components/ui/Logo';
import { formatMinutes } from '@/lib/format';
import { dayTarget, isScheduled } from '@/lib/metrics';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useGame } from '@/store/useGame';

const KEY = 'cadence-intro';

function greeting(hour: number) {
  if (hour < 5) return 'Still up';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * A short cinematic welcome, once a day: your name, your streak and today's
 * mission. Any key or tap skips it.
 */
export function DailyIntro() {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const name = useStore((s) => s.settings.userName);
  const g = useGame();
  const [show, setShow] = useState(() => {
    if (import.meta.env.MODE === 'test') return false;
    try {
      return localStorage.getItem(KEY) !== ctx.today;
    } catch {
      return false;
    }
  });

  const close = () => {
    try {
      localStorage.setItem(KEY, ctx.today);
    } catch {
      // ignore
    }
    setShow(false);
  };

  useEffect(() => {
    if (!show) return;
    const onKey = () => close();
    const t = window.setTimeout(close, 7000);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  const target = dayTarget(categories, ctx.today, ctx);
  const count = categories.filter((c) => isScheduled(c, ctx.today, ctx)).length;
  const lines = [
    {
      icon: <Flame className="h-4 w-4 text-orange-400" />,
      text:
        g.currentStreak > 0
          ? `Day ${g.currentStreak} of your streak.`
          : 'Today starts a new streak.',
    },
    {
      icon: <Target className="h-4 w-4 text-cyan-300" />,
      text:
        count > 0
          ? `Mission: ${formatMinutes(target)} across ${count} focus ${count === 1 ? 'area' : 'areas'}.`
          : 'No targets today. Rest, or bank a bonus.',
    },
    { icon: <Trophy className="h-4 w-4 text-amber-300" />, text: `Level ${g.level} · ${g.title}.` },
  ];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Daily welcome"
          className="fixed inset-0 z-[100] flex cursor-pointer items-center justify-center overflow-hidden bg-[#05060a] px-6"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04, filter: 'blur(8px)' }}
          transition={{ duration: 0.6 }}
          onClick={close}
        >
          <motion.div
            className="absolute h-[70vmax] w-[70vmax] rounded-full"
            style={{
              background: 'conic-gradient(from 0deg, #6366f1, #a855f7, #22d3ee, #6366f1)',
              filter: 'blur(120px)',
            }}
            initial={{ opacity: 0, scale: 0.3, rotate: 0 }}
            animate={{ opacity: 0.35, scale: 1, rotate: 180 }}
            transition={{ duration: 6, ease: 'easeOut' }}
          />
          <div className="relative w-full max-w-lg text-white">
            <motion.div
              initial={{ scale: 0.4, opacity: 0, rotate: -120 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 14 }}
            >
              <LogoMark size={56} />
            </motion.div>
            <motion.h1
              className="mt-8 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl"
              initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ delay: 0.35, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              {greeting(new Date().getHours())}
              {name ? (
                <>
                  ,<br />
                  <span className="text-gradient">{name}.</span>
                </>
              ) : (
                '.'
              )}
            </motion.h1>
            <ul className="mt-8 space-y-3">
              {lines.map((l, i) => (
                <motion.li
                  key={i}
                  className="flex items-center gap-3 text-lg text-white/85"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1 + i * 0.35, duration: 0.5 }}
                >
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10"
                    aria-hidden
                  >
                    {l.icon}
                  </span>
                  {l.text}
                </motion.li>
              ))}
            </ul>
            <motion.button
              type="button"
              autoFocus
              onClick={close}
              className="mt-10 inline-flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-semibold text-[#0A0B0F] shadow-[0_0_40px_rgb(168_85_247/0.5)]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 2.2 }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
            >
              Let’s go <ArrowRight className="h-4 w-4" aria-hidden />
            </motion.button>
            <motion.div
              className="absolute -bottom-16 left-0 h-0.5 bg-white/40"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ duration: 7, ease: 'linear' }}
              aria-hidden
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
