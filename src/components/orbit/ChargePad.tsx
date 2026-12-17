import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { flyToXp } from '@/components/fx/fx-store';
import { cn } from '@/lib/cn';
import { formatMinutes } from '@/lib/format';
import { iconFor } from '@/lib/icons';
import { buzz, tick } from '@/lib/sound';
import { useStore } from '@/store';
import { useUi } from '@/store/ui';
import type { Category } from '@/types';

const STEP = 15;
const HOLD_DELAY = 260;

/**
 * Tap to add 15 minutes. Press and hold to charge it up: every beat adds another
 * 15 minutes, with a rising tone. Let go and the time flies into your XP.
 */
export function ChargePad({
  category,
  date,
  minutes,
  target,
}: {
  category: Category;
  date: string;
  minutes: number;
  target: number;
}) {
  const addMinutes = useStore((s) => s.addMinutes);
  const sounds = useStore((s) => s.settings.sounds !== false);
  const [charge, setCharge] = useState(0);
  const [holding, setHolding] = useState(false);
  const el = useRef<HTMLButtonElement>(null);
  const timers = useRef<{ start?: number; beat?: number }>({});
  const chargeRef = useRef(0);
  const room = Math.max(0, 1440 - minutes);
  const pct = target > 0 ? Math.min(1, minutes / target) : minutes > 0 ? 1 : 0;
  const done = target > 0 && minutes >= target;
  const Icon = iconFor(category.icon);

  const clear = () => {
    window.clearTimeout(timers.current.start);
    window.clearInterval(timers.current.beat);
    timers.current = {};
  };
  useEffect(() => clear, []);

  const commit = (amount: number) => {
    const add = Math.min(room, amount);
    if (add <= 0) return;
    addMinutes(date, category.id, add);
    useUi.getState().markLog();
    const r = el.current?.getBoundingClientRect();
    if (r)
      flyToXp(
        { x: r.left + r.width / 2, y: r.top + r.height / 2 },
        category.color,
        `+${formatMinutes(add)}`,
      );
  };

  const step = () => {
    const next = Math.min(room, chargeRef.current + STEP);
    if (next === chargeRef.current) return;
    chargeRef.current = next;
    setCharge(next);
    if (sounds) tick(next / STEP);
    buzz(8);
  };

  const down = (e: React.PointerEvent) => {
    if (e.button !== 0 || room === 0) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    chargeRef.current = 0;
    setCharge(0);
    timers.current.start = window.setTimeout(() => {
      setHolding(true);
      step();
      let beats = 0;
      timers.current.beat = window.setInterval(() => {
        beats++;
        step();
        // Speed up after a few beats so long sessions don't take forever.
        if (beats === 4) {
          window.clearInterval(timers.current.beat);
          timers.current.beat = window.setInterval(step, 260);
        }
      }, 480);
    }, HOLD_DELAY);
  };

  const up = () => {
    const wasHolding = holding || chargeRef.current > 0;
    clear();
    setHolding(false);
    if (wasHolding) commit(chargeRef.current);
    else commit(STEP);
    chargeRef.current = 0;
    setCharge(0);
  };

  const cancel = () => {
    clear();
    setHolding(false);
    chargeRef.current = 0;
    setCharge(0);
  };

  return (
    <motion.button
      ref={el}
      type="button"
      data-testid={`charge-${category.name}`}
      aria-label={`Add 15 minutes to ${category.name}. Press and hold to add more. ${formatMinutes(minutes)} of ${formatMinutes(target)} logged.`}
      onPointerDown={down}
      onPointerUp={up}
      onPointerCancel={cancel}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (!e.repeat) commit(STEP);
        }
      }}
      onContextMenu={(e) => e.preventDefault()}
      whileHover={{ y: -3 }}
      animate={holding ? { scale: 0.96 } : { scale: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className={cn(
        'group relative flex min-h-[132px] select-none flex-col justify-between overflow-hidden rounded-card border p-4 text-left',
        'touch-pan-y bg-surface/50 backdrop-blur-xl transition-colors',
        done ? 'border-transparent' : 'border-border/80 hover:border-white/20',
        room === 0 && 'cursor-not-allowed opacity-60',
      )}
      style={
        done
          ? { boxShadow: `0 0 0 1px ${category.color}, 0 0 40px -6px ${category.color}` }
          : undefined
      }
    >
      {/* Liquid fill: rises as the day's target fills */}
      <motion.span
        aria-hidden
        className="absolute inset-x-0 bottom-0"
        style={{ background: `linear-gradient(180deg, ${category.color}33, ${category.color}14)` }}
        initial={false}
        animate={{ height: `${Math.round(pct * 100)}%` }}
        transition={{ type: 'spring', stiffness: 80, damping: 18 }}
      >
        <span
          className="wave absolute -top-2 left-0 h-3 w-[200%]"
          style={{
            background: `radial-gradient(10px 6px at 10px 6px, ${category.color}33 98%, transparent) 0 0/20px 12px repeat-x`,
          }}
        />
      </motion.span>

      {/* Charging glow */}
      <AnimatePresence>
        {holding && (
          <motion.span
            aria-hidden
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              background: `radial-gradient(circle at 50% 60%, ${category.color}55, transparent 70%)`,
            }}
          />
        )}
      </AnimatePresence>

      <span className="relative flex items-start justify-between">
        <span
          className="flex h-11 w-11 items-center justify-center rounded-2xl"
          style={{
            background: `${category.color}26`,
            color: category.color,
            boxShadow: `inset 0 0 0 1px ${category.color}40`,
          }}
        >
          <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
        </span>
        {done ? (
          <motion.span
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            className="flex h-6 w-6 items-center justify-center rounded-full text-white"
            style={{ background: category.color }}
            aria-hidden
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </motion.span>
        ) : (
          <span className="num text-[11px] text-muted">{Math.round(pct * 100)}%</span>
        )}
      </span>

      <span className="relative">
        <span className="block truncate text-[15px] font-semibold">{category.name}</span>
        <span className="num mt-0.5 block text-xs text-muted">
          {formatMinutes(minutes)} / {formatMinutes(target)}
        </span>
      </span>

      <AnimatePresence>
        {charge > 0 && (
          <motion.span
            key="charge"
            initial={{ opacity: 0, y: 8, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="num absolute right-3 top-14 rounded-full px-2.5 py-1 text-lg font-bold text-white"
            style={{ background: category.color, boxShadow: `0 0 30px ${category.color}` }}
            aria-live="polite"
          >
            +{formatMinutes(charge)}
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
