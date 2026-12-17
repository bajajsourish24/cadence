import { motion } from 'framer-motion';
import { Hand, Quote } from 'lucide-react';
import { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import {
  dailyEfficiency,
  dayTarget,
  dayTotal,
  isScheduled,
  minutesOn,
  targetOn,
} from '@/lib/metrics';
import { NUDGE_LINES, pick, QUOTES } from '@/lib/quotes';
import { useStore } from '@/store';
import { useActiveCategories, useAllCategories, useMetricContext } from '@/store/selectors';
import { useGame } from '@/store/useGame';
import { ChargePad } from './ChargePad';
import { OrbitHero } from './OrbitHero';

function greeting(hour: number): string {
  if (hour < 5) return 'Burning the midnight oil';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function headline(eff: number | null, logged: number): string {
  if (eff == null) return 'Rest day. Recharge, or bank a bonus session.';
  if (logged === 0) return 'A blank orbit. Light it up.';
  if (eff >= 100) return 'Every orbit complete. Legendary.';
  if (eff >= 70) return 'Almost there. Close it out.';
  if (eff >= 40) return 'Momentum is building.';
  return 'Ignition. Keep stacking.';
}

/** The Today hero: orbit on one side, the day's mission and charge pads on the other. */
export function MissionControl() {
  const ctx = useMetricContext();
  const all = useAllCategories();
  const active = useActiveCategories();
  const logs = useStore((s) => s.logs);
  const name = useStore((s) => s.settings.userName);
  const g = useGame();

  const eff = dailyEfficiency(all, logs, ctx.today, ctx);
  const total = dayTotal(logs, ctx.today, new Set(all.map((c) => c.id)));
  const target = dayTarget(all, ctx.today, ctx);
  const items = useMemo(
    () =>
      active.map((c) => ({
        category: c,
        minutes: minutesOn(logs, ctx.today, c.id),
        target: isScheduled(c, ctx.today, ctx) ? targetOn(c, ctx.today) : 0,
      })),
    [active, logs, ctx],
  );
  const scheduled = items.filter((i) => i.target > 0);
  const quote = pick(QUOTES, ctx.today);
  const nudge = pick(NUDGE_LINES, `n${ctx.today}`);

  return (
    <Card className="relative overflow-hidden p-5 md:p-8">
      <div className="pointer-events-none absolute inset-0 grid-fade opacity-40" aria-hidden />
      <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-12">
        <OrbitHero
          items={scheduled}
          efficiency={eff}
          total={total}
          target={target}
          streak={g.currentStreak}
        />

        <div className="min-w-0">
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-[13px] uppercase tracking-[0.2em] text-muted"
          >
            {greeting(new Date().getHours())}
            {name ? `, ${name}` : ''}
          </motion.p>
          <motion.h1
            key={headline(eff, total)}
            initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.5 }}
            className="mt-2 text-3xl font-semibold leading-[1.1] tracking-tight md:text-[40px]"
          >
            {headline(eff, total)}
          </motion.h1>
          <p className="mt-3 flex items-start gap-2 text-[14px] leading-relaxed text-muted">
            <Quote className="mt-1 h-3.5 w-3.5 shrink-0 text-fuchsia-400" aria-hidden />
            {total === 0 ? (
              nudge
            ) : (
              <span>
                <span className="italic text-text">{quote.text}</span>
                {quote.by && <> · {quote.by}</>}
              </span>
            )}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {items.map((i) => (
              <ChargePad
                key={i.category.id}
                category={i.category}
                date={ctx.today}
                minutes={i.minutes}
                target={i.target}
              />
            ))}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <Hand className="h-3.5 w-3.5" aria-hidden /> Tap for +15m. Press and hold to charge
            more. Or press{' '}
            <kbd className="rounded border border-border px-1 font-mono text-[10px]">Ctrl K</kbd>{' '}
            and type “dsa 2h”.
          </p>
        </div>
      </div>
    </Card>
  );
}
