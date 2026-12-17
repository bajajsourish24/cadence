import { motion } from 'framer-motion';
import { Flame, Quote } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { CountUp } from '@/components/ui/CountUp';
import { InfoTip } from '@/components/ui/InfoTip';
import { Ring } from '@/components/ui/Ring';
import { formatMinutes } from '@/lib/format';
import { dailyEfficiency, dayTarget, dayTotal } from '@/lib/metrics';
import { NUDGE_LINES, pick, QUOTES } from '@/lib/quotes';
import { useStore } from '@/store';
import { useAllCategories, useMetricContext } from '@/store/selectors';
import { useGame } from '@/store/useGame';

function greeting(hour: number): string {
  if (hour < 5) return 'Burning the midnight oil';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function headline(eff: number | null, logged: number): string {
  if (eff == null) return 'Rest day. Recharge or log a bonus session.';
  if (logged === 0) return 'Let’s make today count.';
  if (eff >= 100) return 'Every target hit. Legendary.';
  if (eff >= 70) return 'Strong day. Close it out.';
  if (eff >= 40) return 'Momentum is building.';
  return 'You’ve started. Keep stacking.';
}

export function HeroCard() {
  const ctx = useMetricContext();
  const categories = useAllCategories();
  const logs = useStore((s) => s.logs);
  const name = useStore((s) => s.settings.userName);
  const g = useGame();

  const eff = dailyEfficiency(categories, logs, ctx.today, ctx);
  const logged = dayTotal(logs, ctx.today, new Set(categories.map((c) => c.id)));
  const target = dayTarget(categories, ctx.today, ctx);
  const quote = pick(QUOTES, ctx.today);
  const nudge = pick(NUDGE_LINES, `n${ctx.today}`);

  return (
    <Card className="relative overflow-hidden p-5 md:p-7">
      <div
        className="pointer-events-none absolute -right-16 -top-28 h-72 w-72 rounded-full bg-accent/25 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"
        aria-hidden
      />
      <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
        <Ring
          value={eff}
          size={136}
          stroke={11}
          label={`Today's efficiency ${eff == null ? 'not applicable' : `${Math.round(eff)}%`}`}
        >
          {eff == null ? (
            <span className="num text-3xl font-semibold">—</span>
          ) : (
            <CountUp className="num text-4xl font-semibold" value={Math.round(eff)} />
          )}
          <span className="text-[11px] text-muted">{eff == null ? 'no target' : '% today'}</span>
        </Ring>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] text-muted">
              {greeting(new Date().getHours())}
              {name ? ', ' : ''}
              {name && <span className="font-medium text-text">{name}</span>}
            </p>
            {g.currentStreak > 0 && (
              <motion.span
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2 py-0.5 text-xs font-medium text-orange-400"
              >
                <Flame className="h-3.5 w-3.5" aria-hidden /> {g.currentStreak}-day streak
              </motion.span>
            )}
          </div>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight md:text-[32px] md:leading-tight">
            {headline(eff, logged)}
          </h1>
          <p className="mt-2 flex items-center gap-2 text-[15px]">
            <span className="num font-medium">{formatMinutes(logged)}</span>
            <span className="text-muted">
              of <span className="num">{formatMinutes(target)}</span> logged today
            </span>
            <InfoTip text="Today's efficiency: for each focus area scheduled today, time counts up to its target. The ring is that capped time divided by today's total target." />
          </p>
          <div className="mt-4 flex items-start gap-2.5 rounded-input border border-border/70 bg-bg/40 px-3.5 py-2.5">
            <Quote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fuchsia-400" aria-hidden />
            <p className="text-[13px] leading-relaxed">
              {logged === 0 ? (
                <span className="text-muted">{nudge}</span>
              ) : (
                <>
                  <span className="italic">{quote.text}</span>
                  {quote.by && <span className="text-muted"> · {quote.by}</span>}
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
